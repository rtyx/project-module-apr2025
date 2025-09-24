#!/usr/bin/env tsx
/**
 * RAG Indexing Script
 *
 * Usage:
 *   pnpm tsx scripts/build-index.ts                    # Normal indexing
 *   pnpm tsx scripts/build-index.ts --force-recreate   # Force recreate index with correct mapping
 *   pnpm tsx scripts/build-index.ts --person-id 347    # Reindex only person 347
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
import { OpenAIEmbeddings } from '@/rag/embeddings';
import { bulkUpsert, ensureIndex, refreshIndex } from '@/rag/stores/es';
import type { Lang } from '@/rag/types';
import { buildArtworkDoc, buildExternalPersonDoc, buildPersonDoc } from '@/scripts/build-docs';
import 'dotenv/config';
import { promises as fs } from 'fs';
import { MongoClient } from 'mongodb';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

// Safe __dirname for ESM/TSX
const __DIRNAME =
  typeof __dirname !== 'undefined' ? __dirname : dirname(fileURLToPath(import.meta.url));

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
const BATCH_DELAY = Number(process.env.BATCH_DELAY || 0); // 0ms

interface Checkpoint {
  lastRun: string;
  totalProcessed: number;
  phase: string; // e.g., "artworks-en", "persons-de"
  currentBatchIndex: number; // tracks batch progress within each phase for resumability
  artworksProcessed: number;
  personsProcessed: number;
  targetLanguages: string[]; // Track which languages we're processing
  // Streaming resume support: last fully flushed doc _id per phase
  phaseLastId?: Record<string, string | null>;
}

/**
 * Parse command line arguments
 *
 * @returns The parsed arguments
 */
function parseArgs() {
  const args = process.argv.slice(2);
  const forceRecreate = args.includes('--force-recreate');
  const testMode = args.includes('--test-mode');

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

  return { forceRecreate, personId, artworkId, testMode };
}

/**
 * Generate phases for all languages
 *
 * @returns The phases
 */
function generatePhases(): string[] {
  // All languages: artworks-en → artworks-de → persons-en → persons-de → external-en → external-de
  return [
    ...DEFAULT_LANGS.map(lang => `artworks-${lang}`),
    ...DEFAULT_LANGS.map(lang => `persons-${lang}`),
    ...DEFAULT_LANGS.map(lang => `external-${lang}`),
  ];
}

/**
 * Load checkpoint from file
 *
 * @returns The checkpoint
 */
async function loadCheckpoint(): Promise<Checkpoint | null> {
  try {
    const data = await fs.readFile(CHECKPOINT_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return null;
  }
}

/**
 * Save checkpoint to file
 *
 * @param checkpoint - The checkpoint
 */
async function saveCheckpoint(checkpoint: Checkpoint): Promise<void> {
  await fs.writeFile(CHECKPOINT_FILE, JSON.stringify(checkpoint, null, 2));
}

/**
 * Chunk an array into smaller arrays
 *
 * @param arr - The array to chunk
 * @param size - The size of the chunks
 * @returns The chunked arrays
 */
function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

/**
 * Delay for a given number of milliseconds
 *
 * @param ms - The number of milliseconds to delay
 */
async function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Exponential backoff with jitter
 *
 * @param fn - The function to execute
 * @param attempt - The attempt number
 * @param maxAttempts - The maximum number of attempts
 * @returns The result of the function
 */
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

/**
 * Validate checkpoint
 *
 * @param checkpoint - The checkpoint
 */
function validateCheckpoint(checkpoint: Checkpoint): void {
  const { phase, currentBatchIndex, artworksProcessed, personsProcessed } = checkpoint;

  // Determine phases correctly for multi-language runs
  const phases = generatePhases();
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

/**
 * Get the next phase in sequence
 *
 * @param currentPhase - The current phase
 * @param phases - The phases
 * @returns The next phase
 */
function getNextPhase(currentPhase: string, phases: string[]): string | null {
  const currentIndex = phases.indexOf(currentPhase);
  if (currentIndex === -1 || currentIndex === phases.length - 1) {
    return null;
  }
  return phases[currentIndex + 1];
}

/**
 * Process one batch: embed + bulk upsert
 *
 * @param batch - The batch
 * @param embeddings - The embeddings
 * @returns The processed batch
 */
async function processBatch(
  batch: any[],
  embeddings: OpenAIEmbeddings
): Promise<{ processed: number; success: boolean }> {
  try {
    // Embed with retry logic
    const vectors = await exponentialBackoff(() => embeddings.embed(batch.map(d => d.chunk)));

    const withVec = batch.map((d, i) => ({ ...d, embedding: vectors[i] }));

    // Bulk upsert with retry logic
    await exponentialBackoff(() => bulkUpsert(withVec, false));

    return { processed: withVec.length, success: true };
  } catch (error: any) {
    scriptLogger.error(`Batch processing failed:`, error.message);
    return { processed: 0, success: false };
  }
}

/**
 * Filter data for test mode (Giacometti and Picasso subset)
 *
 * @param db - The database
 * @returns The test mode data
 */
async function getTestModeData(db: any): Promise<{
  artworks: any[];
  persons: any[];
}> {
  // Find Giacometti (942) and Picasso (1492) by specific IDs
  const testPersonIds = [942, 1492];
  const testPersons = await db
    .collection('persons')
    .find({
      Id: { $in: testPersonIds },
    })
    .toArray();

  scriptLogger.info(
    `Found ${testPersons.length} test persons: ${testPersons.map((p: any) => (p.name || p.NameTxt) + ' (ID: ' + p.Id + ')').join(', ')}`
  );

  // Extract artwork IDs from the person records
  const artworkIds: number[] = [];
  testPersons.forEach((person: any) => {
    // Extract artwork IDs from PerObjectRef.Items
    const ids =
      person.PerObjectRef?.Items?.map((item: any) => item.ReferencedId).filter(
        (id: any) => id != null
      ) || [];
    if (ids.length > 0) {
      artworkIds.push(...ids);
      scriptLogger.info(
        `Found ${ids.length} artwork IDs for person ${person.Id}: ${ids.slice(0, 5).join(', ')}${ids.length > 5 ? '...' : ''}`
      );
    }
  });

  const uniqueArtworkIds = [...new Set(artworkIds.filter(id => id != null))];
  scriptLogger.info(
    `Extracted ${uniqueArtworkIds.length} artwork IDs from person records: ${uniqueArtworkIds.slice(0, 5).join(', ')}${uniqueArtworkIds.length > 5 ? '...' : ''}`
  );

  // Find artworks by their IDs
  const testArtworks =
    uniqueArtworkIds.length > 0
      ? await db
          .collection('artworks')
          .find({ Id: { $in: uniqueArtworkIds } })
          .toArray()
      : [];

  scriptLogger.info(`Found ${testArtworks.length} artworks by test artists`);

  return {
    artworks: testArtworks,
    persons: testPersons,
  };
}

/**
 * Reindex a single person or artwork
 *
 * @param person - The person
 * @param lang - The language
 * @param buildExternalPerson - The build external person function
 * @returns The built docs
 */
async function buildDocsForPersonWithExternal(
  person: unknown,
  lang: Lang,
  buildExternalPerson: typeof buildExternalPersonDoc
): Promise<any[]> {
  return (async () => {
    const docs: any[] = [];
    const personDocs = await buildPersonDoc(person, lang);
    docs.push(...personDocs);
    try {
      const externalDocs = await buildExternalPerson(person, lang);
      docs.push(...externalDocs);
    } catch (error) {
      scriptLogger.warn(
        `Failed to build external content for person ${(person as any).id}: ${(error as Error).message}`
      );
    }
    return docs;
  })();
}

/**
 * Main function
 */
async function main() {
  const { forceRecreate, testMode } = parseArgs();
  const embeddings = createEmbeddings();

  await setupIndex(embeddings, forceRecreate);
  const checkpoint = await loadCheckpoint();
  const startTime = new Date().toISOString();

  logCheckpointInfo(checkpoint);

  const client = new MongoClient(MONGO_URL);
  await client.connect();
  const db = client.db(DB_NAME);

  const { artworks, persons } = await loadData(db, testMode);
  const currentCheckpoint = initializeCheckpoint(checkpoint, startTime);

  const phases = generatePhases();
  logProcessingInfo(phases, testMode);

  await processPhases(phases, currentCheckpoint, artworks, persons, embeddings);
  await finalizeProcessing(currentCheckpoint);

  await client.close();
  logCompletion(currentCheckpoint);
}

/**
 * Create embeddings
 *
 * @returns The embeddings
 */
function createEmbeddings(): OpenAIEmbeddings {
  return new OpenAIEmbeddings(
    process.env.OPENAI_API_KEY,
    process.env.EMBED_MODEL,
    Number(process.env.EMBED_DIMS || 1536)
  );
}

/**
 * Setup index
 *
 * @param embeddings - The embeddings
 * @param forceRecreate - The force recreate
 */
async function setupIndex(embeddings: OpenAIEmbeddings, forceRecreate: boolean): Promise<void> {
  if (forceRecreate) {
    scriptLogger.info('🔄 Force recreating Elasticsearch index...');
    await ensureIndex(embeddings.dims, true);
  } else {
    await ensureIndex(embeddings.dims);
  }
}

/**
 * Log checkpoint info
 *
 * @param checkpoint - The checkpoint
 */
function logCheckpointInfo(checkpoint: Checkpoint | null): void {
  if (checkpoint) {
    scriptLogger.info(`Found checkpoint from ${checkpoint.lastRun}`);
    scriptLogger.info(`Resuming from phase: ${checkpoint.phase}`);
    scriptLogger.info(
      `Progress: ${checkpoint.totalProcessed} total, ${checkpoint.artworksProcessed} artworks, ${checkpoint.personsProcessed} persons`
    );
    scriptLogger.info(`Current batch: ${checkpoint.currentBatchIndex + 1}`);
  }
}

/**
 * Load data
 *
 * @param db - The database
 * @param testMode - The test mode
 * @returns The loaded data
 */
async function loadData(db: any, testMode: boolean): Promise<{ artworks: any[]; persons: any[] }> {
  if (testMode) {
    scriptLogger.info('🧪 Test mode enabled: Loading Giacometti and Picasso subset...');
    const testData = await getTestModeData(db);
    return { artworks: testData.artworks, persons: testData.persons };
  }

  const artworks = await db.collection('artworks').find().toArray();
  const persons = await db.collection('persons').find().toArray();
  return { artworks, persons };
}

/**
 * Initialize checkpoint
 *
 * @param checkpoint - The checkpoint
 * @param startTime - The start time
 * @returns The initialized checkpoint
 */
function initializeCheckpoint(checkpoint: Checkpoint | null, startTime: string): Checkpoint {
  const currentCheckpoint: Checkpoint = checkpoint || {
    lastRun: startTime,
    totalProcessed: 0,
    phase: generatePhases()[0],
    currentBatchIndex: 0,
    artworksProcessed: 0,
    personsProcessed: 0,
    targetLanguages: DEFAULT_LANGS,
  };

  if (checkpoint) {
    validateCheckpoint(checkpoint);
  }

  return currentCheckpoint;
}

/**
 * Log processing info
 *
 * @param phases - The phases
 * @param testMode - The test mode
 */
function logProcessingInfo(phases: string[], testMode: boolean): void {
  scriptLogger.info(`\n🎯 Processing phases: ${phases.join(' → ')}`);
  if (testMode) {
    scriptLogger.info(`🧪 TEST MODE: Processing only Giacometti and Picasso data`);
  }
  scriptLogger.info(`🌍 Multi-language mode: ${DEFAULT_LANGS.join(', ').toUpperCase()}`);
}

/**
 * Process phases
 *
 * @param phases - The phases
 * @param currentCheckpoint - The current checkpoint
 * @param artworks - The artworks
 * @param persons - The persons
 * @param embeddings - The embeddings
 * @returns The processed phases
 */
async function processPhases(
  phases: string[],
  currentCheckpoint: Checkpoint,
  artworks: any[],
  persons: any[],
  embeddings: OpenAIEmbeddings
): Promise<void> {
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

    const docs = await generateDocsForPhase(type, lang, artworks, persons);
    const completedPhase = await processPhaseBatches(docs, currentCheckpoint, embeddings, type);

    if (completedPhase && currentCheckpoint.currentBatchIndex >= chunk(docs, EMBED_BATCH).length) {
      const next = getNextPhase(phase, phases);
      currentCheckpoint.phase = next ?? 'complete';
      currentCheckpoint.currentBatchIndex = 0;
      await saveCheckpoint(currentCheckpoint);
    } else {
      await saveCheckpoint(currentCheckpoint);
      break;
    }
  }
}

/**
 * Generate docs for phase
 *
 * @param type - The type
 * @param lang - The language
 * @param artworks - The artworks
 * @param persons - The persons
 * @returns The generated docs
 */
async function generateDocsForPhase(
  type: string,
  lang: string,
  artworks: any[],
  persons: any[]
): Promise<any[]> {
  if (type === 'artworks') {
    const artworkDocs = await Promise.all(artworks.map(a => buildArtworkDoc(a, lang as Lang)));
    return artworkDocs.flat();
  } else if (type === 'persons') {
    const personDocs = await Promise.all(persons.map(p => buildPersonDoc(p, lang as Lang)));
    return personDocs.flat();
  } else if (type === 'external') {
    scriptLogger.info(`Processing external content for ${persons.length} persons...`);
    const externalDocs = await Promise.all(
      persons.map(person =>
        buildDocsForPersonWithExternal(person, lang as Lang, buildExternalPersonDoc)
      )
    );
    const docs = externalDocs.flat();
    scriptLogger.info(`Generated ${docs.length} external content chunks`);
    return docs;
  }
  return [];
}

/**
 * Process phase batches
 *
 * @param docs - The docs
 * @param currentCheckpoint - The current checkpoint
 * @param embeddings - The embeddings
 * @param type - The type
 * @returns The processed batches
 */
async function processPhaseBatches(
  docs: any[],
  currentCheckpoint: Checkpoint,
  embeddings: OpenAIEmbeddings,
  type: string
): Promise<boolean> {
  const batches = chunk(docs, EMBED_BATCH);
  scriptLogger.info(`${docs.length} chunks → ${batches.length} batches @ ${EMBED_BATCH}/batch`);

  for (let bi = currentCheckpoint.currentBatchIndex; bi < batches.length; bi++) {
    const batch = batches[bi];
    scriptLogger.info(`Processing batch ${bi + 1}/${batches.length} (${batch.length} chunks)`);

    const result = await processBatch(batch, embeddings);

    if (result.success) {
      updateCheckpointProgress(currentCheckpoint, result.processed, type);
      currentCheckpoint.currentBatchIndex = bi + 1;
      await saveCheckpoint(currentCheckpoint);

      scriptLogger.info(
        `✓ Batch ${bi + 1} completed (+${result.processed}) - Total: ${currentCheckpoint.totalProcessed}`
      );
    } else {
      scriptLogger.warn(`✗ Batch ${bi + 1} failed, will retry this batch on next run`);
      return false;
    }

    if (bi < batches.length - 1 && BATCH_DELAY > 0) {
      await delay(BATCH_DELAY);
    }
  }

  return true;
}

/**
 * Update checkpoint progress
 *
 * @param currentCheckpoint - The current checkpoint
 * @param processed - The processed
 * @param type - The type
 */
function updateCheckpointProgress(
  currentCheckpoint: Checkpoint,
  processed: number,
  type: string
): void {
  currentCheckpoint.totalProcessed += processed;
  if (type === 'artworks') {
    currentCheckpoint.artworksProcessed += processed;
  } else {
    currentCheckpoint.personsProcessed += processed;
  }
}

/**
 * Finalize processing
 *
 * @param currentCheckpoint - The current checkpoint
 */
async function finalizeProcessing(currentCheckpoint: Checkpoint): Promise<void> {
  if (currentCheckpoint.phase === 'complete') {
    try {
      await fs.unlink(CHECKPOINT_FILE);
      scriptLogger.info('\n✓ Checkpoint file cleared');
    } catch {
      // File doesn't exist, that's fine
    }
  }

  await refreshIndex();
}

/**
 * Log completion
 *
 * @param currentCheckpoint - The current checkpoint
 */
function logCompletion(currentCheckpoint: Checkpoint): void {
  scriptLogger.info(`\n🎉 RAG index build complete!`);
  scriptLogger.info(`Total chunks processed: ${currentCheckpoint.totalProcessed}`);
  scriptLogger.info(`Artworks: ${currentCheckpoint.artworksProcessed}`);
  scriptLogger.info(`Persons: ${currentCheckpoint.personsProcessed}`);
}

main().catch(err => {
  scriptLogger.error('\n❌ Script failed:', err);
  process.exit(1);
});
