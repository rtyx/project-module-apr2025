#!/usr/bin/env tsx
/* eslint-disable no-console */
import "dotenv/config";
import { MongoClient } from "mongodb";
import { buildArtworkChunks, buildPersonChunks } from "../app/lib/rag/build-doc";
import { OpenAIEmbeddings } from "../app/lib/rag/embed";
import { bulkUpsert, ensureIndex } from "../app/lib/rag/es";

const MONGO_URL = process.env.MONGODB_URI || "mongodb://localhost:27017";
const DB_NAME = process.env.MONGODB_DB_NAME || "khz";

async function* batched<T>(arr: T[], size = 64) {
  for (let i = 0; i < arr.length; i += size) yield arr.slice(i, i + size);
}

async function main() {
  const emb = new OpenAIEmbeddings(process.env.OPENAI_API_KEY!, process.env.EMBED_MODEL, Number(process.env.EMBED_DIMS || 1536));
  await ensureIndex(emb.dims);

  const client = new MongoClient(MONGO_URL);
  await client.connect();
  const db = client.db(DB_NAME);

  const artworks = await db.collection("artworks").find().toArray();
  const persons  = await db.collection("persons").find().toArray();

  const langs: Array<"en" | "de"> = ["en", "de"];
  let total = 0;

  for (const lang of langs) {
    const aDocs = artworks.flatMap(a => buildArtworkChunks(a, lang));
    const pDocs = persons.flatMap(p => buildPersonChunks(p, lang));
    const docs = [...aDocs, ...pDocs];

    for await (const batch of batched(docs, 64)) {
      const vectors = await emb.embed(batch.map(d => d.chunk));
      const withVec = batch.map((d, i) => ({ ...d, embedding: vectors[i] }));
      await bulkUpsert(withVec);
      total += withVec.length;
      console.log(`Indexed ${withVec.length} chunks (${lang}). Running total: ${total}`);
    }
  }

  await client.close();
  console.log(`RAG index build complete. Total chunks: ${total}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
