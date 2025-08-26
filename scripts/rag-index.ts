#!/usr/bin/env tsx
/* eslint-disable no-console */
import { buildArtworkChunks, buildPersonChunks } from "@/app/lib/rag/build-doc";
import { OpenAIEmbeddings } from "@/app/lib/rag/embed";
import { bulkUpsert, ensureIndex, refreshIndex } from "@/app/lib/rag/es";
import "dotenv/config";
import { promises as fs } from "fs";
import { MongoClient } from "mongodb";
import { join } from "path";

const MONGO_URL = process.env.MONGODB_URI || "mongodb://localhost:27017";
const DB_NAME   = process.env.MONGODB_DB_NAME || "khz";
const CHECKPOINT_FILE = join(__dirname, "rag-index-checkpoint.json");

// Tuneables via env
const EMBED_BATCH       = Number(process.env.EMBED_BATCH || 100);
const INDEX_CONCURRENCY = Number(process.env.INDEX_CONCURRENCY || 3);
const LANGS = (process.env.INDEX_LANGS || "en,de").split(",").map(s => s.trim() as "en"|"de");

interface Checkpoint {
  lastRun: string;
  totalProcessed: number;
  artworksProcessed: number;
  personsProcessed: number;
  currentLang?: "en" | "de";
  currentType?: "artwork" | "person";
  currentBatchIndex?: number;
}

async function loadCheckpoint(): Promise<Checkpoint | null> {
  try {
    const data = await fs.readFile(CHECKPOINT_FILE, "utf-8");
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

// Simple promise pool
async function pAll<T>(tasks: (() => Promise<T>)[], concurrency: number): Promise<T[]> {
  const ret: T[] = [];
  let i = 0;
  const run = async () => {
    while (i < tasks.length) {
      const t = tasks[i++];
      ret.push(await t());
    }
  };
  const workers = Array.from({ length: Math.max(1, concurrency) }, run);
  await Promise.all(workers);
  return ret;
}

async function main() {
  const emb = new OpenAIEmbeddings(process.env.OPENAI_API_KEY!, process.env.EMBED_MODEL, Number(process.env.EMBED_DIMS || 1536));
  await ensureIndex(emb.dims);

  // Load checkpoint if exists
  const checkpoint = await loadCheckpoint();
  const startTime = new Date().toISOString();
  
  if (checkpoint) {
    console.log(`Found checkpoint from ${checkpoint.lastRun}`);
    console.log(`Resuming from: ${checkpoint.totalProcessed} total chunks processed`);
    console.log(`Artworks: ${checkpoint.artworksProcessed}, Persons: ${checkpoint.personsProcessed}`);
    if (checkpoint.currentLang) {
      console.log(`Current language: ${checkpoint.currentLang}, Type: ${checkpoint.currentType}, Batch: ${checkpoint.currentBatchIndex || 0}`);
    }
  }

  const client = new MongoClient(MONGO_URL);
  await client.connect();
  const db = client.db(DB_NAME);

  const artworks = await db.collection("artworks").find().toArray();
  const persons  = await db.collection("persons").find().toArray();

  let totalProcessed = checkpoint?.totalProcessed || 0;
  let artworksProcessed = checkpoint?.artworksProcessed || 0;
  let personsProcessed = checkpoint?.personsProcessed || 0;

  // Determine starting point
  let startLangIndex = 0;
  
  if (checkpoint?.currentLang) {
    startLangIndex = LANGS.indexOf(checkpoint.currentLang);
    if (startLangIndex === -1) startLangIndex = 0;
  }

  for (let langIndex = startLangIndex; langIndex < LANGS.length; langIndex++) {
    const lang = LANGS[langIndex];
    
    // Process artworks for this language
    if (langIndex === startLangIndex && checkpoint?.currentType === "artwork") {
      // Resume from specific batch index
      const aDocs = artworks.flatMap(a => buildArtworkChunks(a, lang));
      const batches = chunk(aDocs, EMBED_BATCH);
      const startBatchIndex = checkpoint.currentBatchIndex || 0;
      
      console.log(`[${lang}] Resuming artworks from batch ${startBatchIndex + 1}/${batches.length} (${aDocs.length} chunks @ ${EMBED_BATCH}/batch)`);
      
      for (let bi = startBatchIndex; bi < batches.length; bi++) {
        const batch = batches[bi];
        const vectors = await emb.embed(batch.map(d => d.chunk));
        const withVec = batch.map((d, i) => ({ ...d, embedding: vectors[i] }));
        await bulkUpsert(withVec, false);
        
        totalProcessed += withVec.length;
        artworksProcessed += withVec.length;
        
        // Save checkpoint
        await saveCheckpoint({
          lastRun: startTime,
          totalProcessed,
          artworksProcessed,
          personsProcessed,
          currentLang: lang,
          currentType: "artwork",
          currentBatchIndex: bi + 1
        });
        
        if (bi % 10 === 0 || bi === batches.length - 1) {
          console.log(`[${lang}] batch ${bi + 1}/${batches.length} (+${withVec.length}) total=${totalProcessed}`);
        }
      }
    } else {
      // Process all artworks for this language
      const aDocs = artworks.flatMap(a => buildArtworkChunks(a, lang));
      const batches = chunk(aDocs, EMBED_BATCH);
      console.log(`[${lang}] ${aDocs.length} artwork chunks → ${batches.length} batches @ ${EMBED_BATCH}/batch`);

      // Build task list; each task embeds one batch then bulk indexes without refresh.
      const tasks = batches.map((batch, bi) => async () => {
        const vectors = await emb.embed(batch.map(d => d.chunk));
        const withVec = batch.map((d, i) => ({ ...d, embedding: vectors[i] }));
        await bulkUpsert(withVec, false);
        
        totalProcessed += withVec.length;
        artworksProcessed += withVec.length;
        
        // Save checkpoint
        await saveCheckpoint({
          lastRun: startTime,
          totalProcessed,
          artworksProcessed,
          personsProcessed,
          currentLang: lang,
          currentType: "artwork"
        });
        
        if (bi % 10 === 0) console.log(`[${lang}] batch ${bi + 1}/${batches.length} (+${withVec.length}) total=${totalProcessed}`);
        return withVec.length;
      });

      // Run with limited concurrency to overlap network/ES work.
      await pAll(tasks, INDEX_CONCURRENCY);
    }

    // Process persons for this language
    if (langIndex === startLangIndex && checkpoint?.currentType === "person") {
      // Resume from specific batch index
      const pDocs = persons.flatMap(p => buildPersonChunks(p, lang));
      const batches = chunk(pDocs, EMBED_BATCH);
      const startBatchIndex = checkpoint.currentBatchIndex || 0;
      
      console.log(`[${lang}] Resuming persons from batch ${startBatchIndex + 1}/${batches.length} (${pDocs.length} chunks @ ${EMBED_BATCH}/batch)`);
      
      for (let bi = startBatchIndex; bi < batches.length; bi++) {
        const batch = batches[bi];
        const vectors = await emb.embed(batch.map(d => d.chunk));
        const withVec = batch.map((d, i) => ({ ...d, embedding: vectors[i] }));
        await bulkUpsert(withVec, false);
        
        totalProcessed += withVec.length;
        personsProcessed += withVec.length;
        
        // Save checkpoint
        await saveCheckpoint({
          lastRun: startTime,
          totalProcessed,
          artworksProcessed,
          personsProcessed,
          currentLang: lang,
          currentType: "person",
          currentBatchIndex: bi + 1
        });
        
        if (bi % 10 === 0 || bi === batches.length - 1) {
          console.log(`[${lang}] batch ${bi + 1}/${batches.length} (+${withVec.length}) total=${totalProcessed}`);
        }
      }
    } else {
      // Process all persons for this language
      const pDocs = persons.flatMap(p => buildPersonChunks(p, lang));
      const batches = chunk(pDocs, EMBED_BATCH);
      console.log(`[${lang}] ${pDocs.length} person chunks → ${batches.length} batches @ ${EMBED_BATCH}/batch`);

      // Build task list; each task embeds one batch then bulk indexes without refresh.
      const tasks = batches.map((batch, bi) => async () => {
        const vectors = await emb.embed(batch.map(d => d.chunk));
        const withVec = batch.map((d, i) => ({ ...d, embedding: vectors[i] }));
        await bulkUpsert(withVec, false);
        
        totalProcessed += withVec.length;
        personsProcessed += withVec.length;
        
        // Save checkpoint
        await saveCheckpoint({
          lastRun: startTime,
          totalProcessed,
          artworksProcessed,
          personsProcessed,
          currentLang: lang,
          currentType: "person"
        });
        
        if (bi % 10 === 0) console.log(`[${lang}] batch ${bi + 1}/${batches.length} (+${withVec.length}) total=${totalProcessed}`);
        return withVec.length;
      });

      // Run with limited concurrency to overlap network/ES work.
      await pAll(tasks, INDEX_CONCURRENCY);
    }
  }

  // Clear checkpoint on completion
  try {
    await fs.unlink(CHECKPOINT_FILE);
    console.log("Checkpoint file cleared");
  } catch {
    // File doesn't exist, that's fine
  }

  // Single refresh at the end
  await refreshIndex();

  await client.close();
  console.log(`RAG index build complete. Total chunks: ${totalProcessed}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
