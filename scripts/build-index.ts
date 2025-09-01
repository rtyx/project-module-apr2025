#!/usr/bin/env tsx
/**
 * RAG Indexing Script
 *
 * Usage:
 *   pnpm tsx scripts/build-index.ts                    # Normal indexing (all languages)
 *   pnpm tsx scripts/build-index.ts --force-recreate   # Force recreate index with correct mapping
 *   pnpm tsx scripts/build-index.ts --lang en          # Index only English content
 *   pnpm tsx scripts/build-index.ts --lang de          # Index only German content
 *   pnpm tsx scripts/build-index.ts --lang en --force-recreate  # Force recreate + English only
 *   pnpm tsx scripts/build-index.ts --person-id 347    # Reindex only person 347 (all types)
 *   pnpm tsx scripts/build-index.ts --artwork-id 123   # Reindex only artwork 123 (all types)
 *   pnpm tsx scripts/build-index.ts --test-mode        # Test mode: index only Giacometti and Picasso with their artworks
 *
 * Environment variables:
 *   - MONGODB_URI: MongoDB connection string
 *   - MONGODB_DB_NAME: Database name
 *   - OPENAI_API_KEY: OpenAI API key for embeddings
 *   - EMBED_MODEL: OpenAI embedding model name
 *   - EMBED_DIMS: Embedding dimensions
 */
import { scriptLogger } from '@/app/lib/logger';
import { buildArtworkDoc, buildExternalPersonDoc, buildPersonDoc } from '@/scripts/build-docs';
import { OpenAIEmbeddings } from '@/src/rag/embeddings';
import { bulkUpsert, ensureIndex, refreshIndex } from '@/src/rag/stores/es';
import type { Lang } from '@/src/rag/types';
import 'dotenv/config';
import { promises as fs } from 'fs';
import { MongoClient } from 'mongodb';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

// Safe __dirname for ESM/TSX
const __DIRNAME =
  typeof __dirname !== 'undefined'
    ? __dirname
    : dirname(fileURLToPath(import.meta.url));

const MONGO_URL = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.MONGODB_DB_NAME || 'khz';
const CHECKPOINT_FILE = join(__DIRNAME, 'rag-index-checkpoint.json');

// Tuneables via env
const EMBED_BATCH = Number(process.env.EMBED_BATCH || 100);
const DEFAULT_LANGS = (process.env.INDEX_LANGS || 'en,de')
  .split(',')
  .map(s => s.trim() as 'en' | 'de');

// Rate limiting configuration
const OPENAI_RETRY_ATTEMPTS = Number(process.env.OPENAI_RETRY_ATTEMPTS || 3);
const OPENAI_BASE_DELAY = Number(process.env.OPENAI_BASE_DELAY || 1000); // 1 second
const OPENAI_MAX_DELAY = Number(process.env.OPENAI_MAX_DELAY || 30000); // 30 seconds
const BATCH_DELAY = Number(process.env.BATCH_DELAY || 0); // 0ms default; avoid artificial delays

interface Checkpoint {
  lastRun: string;
  totalProcessed: number;
  phase: string; // e.g., "artworks-en", "persons-de"
  currentBatchIndex: number; // kept for backward compatibility; not used in streaming mode
  artworksProcessed: number;
  personsProcessed: number;
  targetLanguages: string[]; // Track which languages we're processing
  // Streaming resume support: last fully flushed doc _id per phase
  phaseLastId?: Record<string, string | null>;
}

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const forceRecreate = args.includes('--force-recreate');
  const testMode = args.includes('--test-mode');
  
  const langIndex = args.findIndex(arg => arg === '--lang');
  let targetLang: string | null = null;

  if (langIndex !== -1 && langIndex + 1 < args.length) {
    targetLang = args[langIndex + 1];
    if (!['en', 'de'].includes(targetLang)) {
      scriptLogger.error('Invalid language. Use --lang en or --lang de');
      process.exit(1);
    }
  }

  const personIdIndex = args.findIndex(arg => arg === '--person-id');
  let personId: number | undefined = undefined;
  if (personIdIndex !== -1 && personIdIndex + 1 < args.length) {
    personId = parseInt(args[personIdIndex + 1]);
    if (isNaN(personId)) {
      scriptLogger.error('Invalid person ID. Must be a number');
      process.exit(1);
    }
  }

  const artworkIdIndex = args.findIndex(arg => arg === '--artwork-id');
  let artworkId: number | undefined = undefined;
  if (artworkIdIndex !== -1 && artworkIdIndex + 1 < args.length) {
    artworkId = parseInt(args[artworkIdIndex + 1]);
    if (isNaN(artworkId)) {
      scriptLogger.error('Invalid artwork ID. Must be a number');
      process.exit(1);
    }
  }

  return { forceRecreate, targetLang, personId, artworkId, testMode };
}

// Generate phases based on target language
function generatePhases(targetLang: string | null): string[] {
  if (targetLang) {
    // Single language: artworks-lang → persons-lang → external-lang
    return [`artworks-${targetLang}`, `persons-${targetLang}`, `external-${targetLang}`];
  } else {
    // All languages: artworks-en → artworks-de → persons-en → persons-de → external-en → external-de
    return [
      ...DEFAULT_LANGS.map(lang => `artworks-${lang}`),
      ...DEFAULT_LANGS.map(lang => `persons-${lang}`),
      ...DEFAULT_LANGS.map(lang => `external-${lang}`),
    ];
  }
}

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

// Exponential backoff with jitter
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
    const status = error?.status ?? error?.response?.status;
    const code = error?.code ?? error?.error?.code;

    const isRateLimited =
      status === 429 ||
      code === 'rate_limit_exceeded' ||
      String(error?.message || '').includes('rate');
    const isTransientNetwork =
      ['ETIMEDOUT', 'ECONNRESET', 'ECONNABORTED'].includes(error?.code) ||
      String(error?.message || '')
        .toLowerCase()
        .includes('timeout');

    const isServerError = typeof status === 'number' && status >= 500;

    const shouldRetry = isRateLimited || isTransientNetwork || isServerError;

    if (attempt >= maxAttempts || !shouldRetry) {
      throw error;
    }

    const delayMs = Math.min(
      OPENAI_BASE_DELAY * Math.pow(2, attempt - 1) + Math.random() * 1000,
      OPENAI_MAX_DELAY
    );

    scriptLogger.warn(
      `Transient error, retrying in ${Math.round(delayMs)}ms (attempt ${attempt}/${maxAttempts})`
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

  // Determine phases correctly for single- vs multi-language runs
  const singleLang =
    checkpoint.targetLanguages.length === 1
      ? checkpoint.targetLanguages[0]
      : null;
  const phases = generatePhases(singleLang);
  if (!phases.includes(phase)) {
    throw new Error(`Invalid checkpoint phase: ${phase}`);
  }

  if (currentBatchIndex < 0) {
    throw new Error(`Invalid batch index: ${currentBatchIndex}`);
  }

  if (artworksProcessed < 0 || personsProcessed < 0) {
    throw new Error(
      `Invalid processed counts: artworks=${artworksProcessed}, persons=${personsProcessed}`
    );
  }
}

// Get the next phase in sequence
function getNextPhase(currentPhase: string, phases: string[]): string | null {
  const currentIndex = phases.indexOf(currentPhase);
  if (currentIndex === -1 || currentIndex === phases.length - 1) {
    return null;
  }
  return phases[currentIndex + 1];
}

// Process one batch: embed + bulk upsert
async function processBatch(
  batch: any[],
  embeddings: OpenAIEmbeddings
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

// Filter data for test mode (Giacometti and Picasso subset)
async function getTestModeData(db: any): Promise<{
  artworks: any[];
  persons: any[];
}> {
  // Find Giacometti (942) and Picasso (1492) by specific IDs
  const testPersonIds = [942, 1492];
  const testPersons = await db
    .collection('persons')
    .find({
      Id: { $in: testPersonIds }
    })
    .toArray();

  scriptLogger.info(`Found ${testPersons.length} test persons: ${testPersons.map((p: any) => `${p.name || p.NameTxt} (ID: ${p.Id})`).join(', ')}`);

  // Extract artwork IDs from the person records
  const artworkIds: number[] = [];
  testPersons.forEach((person: any) => {
    // Extract artwork IDs from PerObjectRef.Items
    if (person.PerObjectRef && person.PerObjectRef.Items) {
      const ids = person.PerObjectRef.Items
        .map((item: any) => item.ReferencedId)
        .filter((id: any) => id != null);
      artworkIds.push(...ids);
      scriptLogger.info(`Found ${ids.length} artwork IDs for person ${person.Id}: ${ids.slice(0, 5).join(', ')}${ids.length > 5 ? '...' : ''}`);
    }
  });

  const uniqueArtworkIds = [...new Set(artworkIds.filter(id => id != null))];
  scriptLogger.info(`Extracted ${uniqueArtworkIds.length} artwork IDs from person records: ${uniqueArtworkIds.slice(0, 5).join(', ')}${uniqueArtworkIds.length > 5 ? '...' : ''}`);

  // Find artworks by their IDs
  const testArtworks = uniqueArtworkIds.length > 0 
    ? await db.collection('artworks').find({ Id: { $in: uniqueArtworkIds } }).toArray()
    : [];

  scriptLogger.info(`Found ${testArtworks.length} artworks by test artists`);

  return {
    artworks: testArtworks,
    persons: testPersons
  };
}

// Reindex a single person or artwork
async function reindexSingleItem(
  embeddings: OpenAIEmbeddings,
  client: MongoClient,
  db: any,
  options: {
    personId?: number;
    artworkId?: number;
    targetLang?: string | null;
  }
): Promise<void> {
  const { personId, artworkId, targetLang } = options;
  
  if (personId) {
    scriptLogger.info(`🔄 Reindexing person ${personId}...`);
    
    // Find the person
    const person = await db.collection('persons').findOne({ Id: personId });
    if (!person) {
      scriptLogger.error(`Person with ID ${personId} not found`);
      return;
    }
    
    const langs = targetLang ? [targetLang as 'en' | 'de'] : DEFAULT_LANGS;
    let totalProcessed = 0;
    
    for (const lang of langs) {
      let docs = [];
      
      // Regular person content
      const personDocs = await buildPersonDoc(person, lang as Lang);
      docs.push(...personDocs);
      scriptLogger.info(`Generated ${docs.length} regular person chunks for ${lang}`);
      
      // External content (automatically included when processing a person)
      try {
        const externalDocs = await buildExternalPersonDoc(person, lang as Lang);
        docs.push(...externalDocs);
        scriptLogger.info(`Generated ${externalDocs.length} external chunks for ${lang}`);
      } catch (error) {
        scriptLogger.warn(`Failed to build external content for person ${personId}: ${(error as Error).message}`);
      }
      
      if (docs.length > 0) {
        const batches = chunk(docs, EMBED_BATCH);
        scriptLogger.info(`Processing ${docs.length} chunks in ${batches.length} batches for ${lang}`);
        
        for (const batch of batches) {
          const result = await processBatch(batch, embeddings);
          if (result.success) {
            totalProcessed += result.processed;
            scriptLogger.info(`✓ Processed batch of ${result.processed} chunks`);
          } else {
            scriptLogger.error(`✗ Failed to process batch`);
          }
        }
      }
    }
    
    scriptLogger.info(`✅ Completed reindexing person ${personId}: ${totalProcessed} chunks processed`);
  }
  
  if (artworkId) {
    scriptLogger.info(`🔄 Reindexing artwork ${artworkId}...`);
    
    // Find the artwork
    const artwork = await db.collection('artworks').findOne({ Id: artworkId });
    if (!artwork) {
      scriptLogger.error(`Artwork with ID ${artworkId} not found`);
      return;
    }
    
    const langs = targetLang ? [targetLang as 'en' | 'de'] : DEFAULT_LANGS;
    let totalProcessed = 0;
    
    for (const lang of langs) {
      const docs = await buildArtworkDoc(artwork, lang as Lang);
      
      if (docs.length > 0) {
        const batches = chunk(docs, EMBED_BATCH);
        scriptLogger.info(`Processing ${docs.length} chunks in ${batches.length} batches for ${lang}`);
        
        for (const batch of batches) {
          const result = await processBatch(batch, embeddings);
          if (result.success) {
            totalProcessed += result.processed;
            scriptLogger.info(`✓ Processed batch of ${result.processed} chunks`);
          } else {
            scriptLogger.error(`✗ Failed to process batch`);
          }
        }
      }
    }
    
    scriptLogger.info(`✅ Completed reindexing artwork ${artworkId}: ${totalProcessed} chunks processed`);
  }
}

async function main() {
  const { forceRecreate, targetLang, personId, artworkId, testMode } = parseArgs();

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

  // Handle single item reindexing
  if (personId || artworkId) {
    await reindexSingleItem(embeddings, client, db, {
      personId,
      artworkId,
      targetLang,
    });
    
    // Refresh the index
    await refreshIndex();
    await client.close();
    
    scriptLogger.info(`🎉 Single item reindexing complete!`);
    return;
  }

  // Load data based on mode
  let artworks: any[], persons: any[];
  
  if (testMode) {
    scriptLogger.info('🧪 Test mode enabled: Loading Giacometti and Picasso subset...');
    const testData = await getTestModeData(db);
    artworks = testData.artworks;
    persons = testData.persons;
  } else {
    artworks = await db.collection('artworks').find().toArray();
    persons = await db.collection('persons').find().toArray();
  }

  scriptLogger.info(
    `Found ${artworks.length} artworks and ${persons.length} persons${testMode ? ' (test mode)' : ''}`
  );

  // Initialize or validate checkpoint
  let currentCheckpoint: Checkpoint = checkpoint || {
    lastRun: startTime,
    totalProcessed: 0,
    phase: generatePhases(targetLang)[0],
    currentBatchIndex: 0,
    artworksProcessed: 0,
    personsProcessed: 0,
    targetLanguages: targetLang ? [targetLang] : DEFAULT_LANGS,
  };

  if (checkpoint) {
    validateCheckpoint(checkpoint, artworks.length, persons.length);
  }

  // Generate phases for this run (no 'complete' phase here)
  const phases = generatePhases(targetLang);

  scriptLogger.info(`\n🎯 Processing phases: ${phases.join(' → ')}`);
  if (testMode) {
    scriptLogger.info(`🧪 TEST MODE: Processing only Giacometti and Picasso data`);
  }
  if (targetLang) {
    scriptLogger.info(`📝 Single language mode: ${targetLang.toUpperCase()}`);
  } else {
    scriptLogger.info(
      `🌍 Multi-language mode: ${DEFAULT_LANGS.join(', ').toUpperCase()}`
    );
  }

  // Process each phase
  let phaseIndex = phases.indexOf(currentCheckpoint.phase);
  if (phaseIndex === -1) phaseIndex = 0;

  for (let i = phaseIndex; i < phases.length; i++) {
    const phase = phases[i];
    const [type, lang] = phase.split('-') as [string, string];

    scriptLogger.info(`\n=== Processing ${phase} ===`);

    // Reset batch index for new phase
    if (phase !== currentCheckpoint.phase) {
      currentCheckpoint.currentBatchIndex = 0;
      currentCheckpoint.phase = phase;
    }

    let docs: any[];
    if (type === 'artworks') {
      const artworkDocs = await Promise.all(
        artworks.map(a => buildArtworkDoc(a, lang as Lang))
      );
      docs = artworkDocs.flat();
    } else if (type === 'persons') {
      const personDocs = await Promise.all(
        persons.map(p => buildPersonDoc(p, lang as Lang))
      );
      docs = personDocs.flat();
    } else if (type === 'external') {
      // Process external content for persons only (for now)
      scriptLogger.info(`Processing external content for ${persons.length} persons...`);
      const externalDocs = [];
      
      for (const person of persons) {
        try {
          const externalChunks = await buildExternalPersonDoc(person, lang as Lang);
          externalDocs.push(...externalChunks);
        } catch (error) {
          scriptLogger.warn(`Failed to build external content for person ${(person as any).id}: ${(error as Error).message}`);
        }
      }
      
      docs = externalDocs;
      scriptLogger.info(`Generated ${docs.length} external content chunks`);
    } else {
      docs = [];
    }

    const batches = chunk(docs, EMBED_BATCH);
    scriptLogger.info(
      `${docs.length} chunks → ${batches.length} batches @ ${EMBED_BATCH}/batch`
    );

    let completedPhase = true;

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

      const result = await processBatch(batch, embeddings);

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
        scriptLogger.warn(
          `✗ Batch ${bi + 1} failed, will retry this batch on next run`
        );
        completedPhase = false;
        // Don't update batch index, retry this batch next time
        break;
      }

      // Optional small delay between batches if configured
      if (bi < batches.length - 1 && BATCH_DELAY > 0) {
        await delay(BATCH_DELAY);
      }
    }

    // Only move to next phase if we finished all batches
    if (
      completedPhase &&
      currentCheckpoint.currentBatchIndex >= batches.length
    ) {
      const next = getNextPhase(phase, phases);
      currentCheckpoint.phase = next ?? 'complete';
      currentCheckpoint.currentBatchIndex = 0; // Reset for next phase
      await saveCheckpoint(currentCheckpoint);
    } else {
      // We didn't finish the phase (e.g., transient failure). Save and stop.
      await saveCheckpoint(currentCheckpoint);
      break;
    }
  }

  // If we got through all phases, mark as complete
  if (currentCheckpoint.phase === 'complete') {
    // Clear checkpoint on completion
    try {
      await fs.unlink(CHECKPOINT_FILE);
      scriptLogger.info('\n✓ Checkpoint file cleared');
    } catch {
      // File doesn't exist, that's fine
    }
  }

  // Single refresh at the end
  await refreshIndex();

  await client.close();
  scriptLogger.info(`\n🎉 RAG index build complete!`);
  scriptLogger.info(
    `Total chunks processed: ${currentCheckpoint.totalProcessed}`
  );
  scriptLogger.info(`Artworks: ${currentCheckpoint.artworksProcessed}`);
  scriptLogger.info(`Persons: ${currentCheckpoint.personsProcessed}`);
}

main().catch(err => {
  scriptLogger.error('\n❌ Script failed:', err);
  process.exit(1);
});
