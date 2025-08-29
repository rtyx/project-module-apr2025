#!/usr/bin/env tsx
/**
 * RAG Indexing Script
 *
 * Usage:
 *   pnpm tsx scripts/rag-index.ts                    # Normal indexing
 *   pnpm tsx scripts/rag-index.ts --force-recreate   # Force recreate index with correct mapping
 *
 * Environment variables:
 *   - MONGODB_URI: MongoDB connection string
 *   - MONGODB_DB_NAME: Database name
 *   - OPENAI_API_KEY: OpenAI API key for embeddings
 *   - EMBED_MODEL: OpenAI embedding model name
 *   - EMBED_DIMS: Embedding dimensions
 */
import { buildArtworkDoc, buildPersonDoc } from '@/app/lib/rag/build-doc';
import { OpenAIEmbeddings } from '@/app/lib/rag/embed';
import { bulkUpsert, ensureIndex, refreshIndex } from '@/app/lib/rag/es';
import type { Lang } from '@/app/lib/rag/types';
import { scriptLogger } from '@/app/lib/logger';
import 'dotenv/config';
import { promises as fs } from 'fs';
import { MongoClient } from 'mongodb';
import { join } from 'path';

const MONGO_URL = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.MONGODB_DB_NAME || 'khz';
const CHECKPOINT_FILE = join(__dirname, 'rag-index-checkpoint.json');

// Tuneables via env
const EMBED_BATCH = Number(process.env.EMBED_BATCH || 100);
const LANGS = (process.env.INDEX_LANGS || 'en,de')
  .split(',')
  .map(s => s.trim() as 'en' | 'de');

// Rate limiting configuration
const OPENAI_RETRY_ATTEMPTS = Number(process.env.OPENAI_RETRY_ATTEMPTS || 3);
const OPENAI_BASE_DELAY = Number(process.env.OPENAI_BASE_DELAY || 1000); // 1 second
const OPENAI_MAX_DELAY = Number(process.env.OPENAI_MAX_DELAY || 30000); // 30 seconds
const BATCH_DELAY = Number(process.env.BATCH_DELAY || 100); // 100ms between batches

interface Checkpoint {
  lastRun: string;
  totalProcessed: number;
  phase: string; // e.g., "artworks-en", "persons-de", "complete"
  currentBatchIndex: number;
  artworksProcessed: number;
  personsProcessed: number;
}

// Phase progression: artworks-en → artworks-de → persons-en → persons-de → complete
const PHASES = [
  ...LANGS.map(lang => `artworks-${lang}`),
  ...LANGS.map(lang => `persons-${lang}`),
  'complete',
];

async function loadCheckpoint(): Promise<Checkpoint | null> {
  try {
    const data = await fs.readFile(CHECKPOINT_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return null;
  }
}

async function saveCheckpoint(checkpoint: Checkpoint): Promise<void> {
  await fs.writeFile(CHECKPOINT_FILE, JSON.stringify(checkpoint, null, 2));
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

// Exponential backoff with jitter for OpenAI API calls
async function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function exponentialBackoff<T>(
  fn: () => Promise<T>,
  attempt: number = 1,
  maxAttempts: number = OPENAI_RETRY_ATTEMPTS
): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    if (attempt >= maxAttempts || !error?.message?.includes('rate_limit')) {
      throw error;
    }

    const delayMs = Math.min(
      OPENAI_BASE_DELAY * Math.pow(2, attempt - 1) + Math.random() * 1000,
      OPENAI_MAX_DELAY
    );

    scriptLogger.warn(
      `Rate limited, retrying in ${Math.round(delayMs)}ms (attempt ${attempt}/${maxAttempts})`
    );
    await delay(delayMs);
    return exponentialBackoff(fn, attempt + 1, maxAttempts);
  }
}

// Simple promise pool with error handling
async function pAll<T>(
  tasks: (() => Promise<T>)[],
  concurrency: number
): Promise<T[]> {
  const ret: T[] = [];
  let i = 0;
  const errors: Error[] = [];

  const run = async () => {
    while (i < tasks.length) {
      const taskIndex = i++;
      try {
        const result = await tasks[taskIndex]();
        ret.push(result);
      } catch (error: any) {
        scriptLogger.error(`Task ${taskIndex + 1} failed:`, error.message);
        errors.push(error);
      }
    }
  };

  const workers = Array.from({ length: Math.max(1, concurrency) }, run);
  await Promise.all(workers);

  if (errors.length > 0) {
    scriptLogger.warn(
      `${errors.length} tasks failed, but continuing with remaining work`
    );
  }

  return ret;
}

function validateCheckpoint(
  checkpoint: Checkpoint,
  totalArtworks: number,
  totalPersons: number
): void {
  const { phase, currentBatchIndex, artworksProcessed, personsProcessed } =
    checkpoint;

  // Validate phase exists
  if (!PHASES.includes(phase)) {
    throw new Error(`Invalid checkpoint phase: ${phase}`);
  }

  // Validate batch index
  if (currentBatchIndex < 0) {
    throw new Error(`Invalid batch index: ${currentBatchIndex}`);
  }

  // Validate processed counts
  if (artworksProcessed < 0 || personsProcessed < 0) {
    throw new Error(
      `Invalid processed counts: artworks=${artworksProcessed}, persons=${personsProcessed}`
    );
  }

  // Validate phase-specific constraints
  if (phase.startsWith('artworks-')) {
    const lang = phase.split('-')[1];
    const expectedChunks = totalArtworks * 3; // Rough estimate, adjust if needed
    if (artworksProcessed > expectedChunks) {
      throw new Error(
        `Artworks processed (${artworksProcessed}) exceeds expected maximum (${expectedChunks})`
      );
    }
  } else if (phase.startsWith('persons-')) {
    const lang = phase.split('-')[1];
    const expectedChunks = totalPersons * 2; // Rough estimate, adjust if needed
    if (personsProcessed > expectedChunks) {
      throw new Error(
        `Persons processed (${personsProcessed}) exceeds expected maximum (${expectedChunks})`
      );
    }
  }
}

function getNextPhase(currentPhase: string): string {
  const currentIndex = PHASES.indexOf(currentPhase);
  if (currentIndex === -1 || currentIndex === PHASES.length - 1) {
    return 'complete';
  }
  return PHASES[currentIndex + 1];
}

async function processBatch(
  batch: any[],
  embeddings: OpenAIEmbeddings,
  checkpoint: Checkpoint,
  startTime: string
): Promise<{ processed: number; success: boolean }> {
  try {
    // Embed with retry logic
    const vectors = await exponentialBackoff(() =>
      embeddings.embed(batch.map(d => d.chunk))
    );

    const withVec = batch.map((d, i) => ({ ...d, embedding: vectors[i] }));

    // Bulk upsert with retry logic
    await exponentialBackoff(() => bulkUpsert(withVec, false));

    return { processed: withVec.length, success: true };
  } catch (error: any) {
    scriptLogger.error(`Batch processing failed:`, error.message);
    return { processed: 0, success: false };
  }
}

async function main() {
  // Check if we should force recreate the index
  const forceRecreate = process.argv.includes('--force-recreate');

  const embeddings = new OpenAIEmbeddings(
    process.env.OPENAI_API_KEY!,
    process.env.EMBED_MODEL,
    Number(process.env.EMBED_DIMS || 1536)
  );

  if (forceRecreate) {
    scriptLogger.info('🔄 Force recreating Elasticsearch index...');
    await ensureIndex(embeddings.dims, true);
  } else {
    await ensureIndex(embeddings.dims);
  }

  // Load checkpoint if exists
  const checkpoint = await loadCheckpoint();
  const startTime = new Date().toISOString();

  if (checkpoint) {
    scriptLogger.info(`Found checkpoint from ${checkpoint.lastRun}`);
    scriptLogger.info(`Resuming from phase: ${checkpoint.phase}`);
    scriptLogger.info(
      `Progress: ${checkpoint.totalProcessed} total, ${checkpoint.artworksProcessed} artworks, ${checkpoint.personsProcessed} persons`
    );
    scriptLogger.info(`Current batch: ${checkpoint.currentBatchIndex + 1}`);
  }

  const client = new MongoClient(MONGO_URL);
  await client.connect();
  const db = client.db(DB_NAME);

  const artworks = await db.collection('artworks').find().toArray();
  const persons = await db.collection('persons').find().toArray();

  scriptLogger.info(
    `Found ${artworks.length} artworks and ${persons.length} persons`
  );

  // Initialize or validate checkpoint
  let currentCheckpoint: Checkpoint = checkpoint || {
    lastRun: startTime,
    totalProcessed: 0,
    phase: PHASES[0],
    currentBatchIndex: 0,
    artworksProcessed: 0,
    personsProcessed: 0,
  };

  if (checkpoint) {
    validateCheckpoint(checkpoint, artworks.length, persons.length);
  }

  // Process each phase
  let phaseIndex = PHASES.indexOf(currentCheckpoint.phase);
  if (phaseIndex === -1) phaseIndex = 0;

  for (let i = phaseIndex; i < PHASES.length - 1; i++) {
    const phase = PHASES[i];
    const [type, lang] = phase.split('-') as [string, string];

    scriptLogger.info(`\n=== Processing ${phase} ===`);

    // Reset batch index for new phase
    if (phase !== currentCheckpoint.phase) {
      currentCheckpoint.currentBatchIndex = 0;
      currentCheckpoint.phase = phase;
    }

    let docs: any[];
    if (type === 'artworks') {
      docs = artworks.flatMap(a => buildArtworkDoc(a, lang as Lang));
    } else {
      docs = persons.flatMap(p => buildPersonDoc(p, lang as Lang));
    }

    const batches = chunk(docs, EMBED_BATCH);
    scriptLogger.info(
      `${docs.length} chunks → ${batches.length} batches @ ${EMBED_BATCH}/batch`
    );

    // Process batches with resume support
    for (
      let bi = currentCheckpoint.currentBatchIndex;
      bi < batches.length;
      bi++
    ) {
      const batch = batches[bi];
      scriptLogger.info(
        `Processing batch ${bi + 1}/${batches.length} (${batch.length} chunks)`
      );

      const result = await processBatch(
        batch,
        embeddings,
        currentCheckpoint,
        startTime
      );

      if (result.success) {
        // Update progress
        currentCheckpoint.totalProcessed += result.processed;
        if (type === 'artworks') {
          currentCheckpoint.artworksProcessed += result.processed;
        } else {
          currentCheckpoint.personsProcessed += result.processed;
        }
        currentCheckpoint.currentBatchIndex = bi + 1;

        // Save checkpoint
        await saveCheckpoint(currentCheckpoint);

        scriptLogger.info(
          `✓ Batch ${bi + 1} completed (+${result.processed}) - Total: ${currentCheckpoint.totalProcessed}`
        );
      } else {
        scriptLogger.warn(`✗ Batch ${bi + 1} failed, continuing with next batch`);
        // Don't update batch index, retry this batch next time
        break;
      }

      // Small delay between batches to avoid overwhelming the API
      if (bi < batches.length - 1) {
        await delay(BATCH_DELAY);
      }
    }

    // Move to next phase
    currentCheckpoint.phase = getNextPhase(phase);
    currentCheckpoint.currentBatchIndex = 0; // Reset for next phase
    await saveCheckpoint(currentCheckpoint);
  }

  // Mark as complete
  currentCheckpoint.phase = 'complete';
  currentCheckpoint.currentBatchIndex = 0;
  await saveCheckpoint(currentCheckpoint);

  // Clear checkpoint on completion
  try {
    await fs.unlink(CHECKPOINT_FILE);
    scriptLogger.info('\n✓ Checkpoint file cleared');
  } catch {
    // File doesn't exist, that's fine
  }

  // Single refresh at the end
  await refreshIndex();

  await client.close();
  scriptLogger.info(`\n🎉 RAG index build complete!`);
  scriptLogger.info(`Total chunks processed: ${currentCheckpoint.totalProcessed}`);
  scriptLogger.info(`Artworks: ${currentCheckpoint.artworksProcessed}`);
  scriptLogger.info(`Persons: ${currentCheckpoint.personsProcessed}`);
}

main().catch(err => {
  scriptLogger.error('\n❌ Script failed:', err);
  process.exit(1);
});
