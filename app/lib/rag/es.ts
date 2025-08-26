import { Client } from "@elastic/elasticsearch";
import type { ChunkDoc } from "./types";

export const ES_INDEX = "khz-chunks";

function esClient() {
  const node = process.env.ES_URL!;
  const apiKey = process.env.ES_API_KEY;
  const username = process.env.ES_USERNAME;
  const password = process.env.ES_PASSWORD;
  return new Client({
    node,
    auth: apiKey ? { apiKey } : (username && password ? { username, password } : undefined)
  });
}

export async function ensureIndex(dims: number): Promise<void> {
  const es = esClient();
  const exists = await es.indices.exists({ index: ES_INDEX });
  if (exists) return;

  await es.indices.create({
    index: ES_INDEX,
    settings: {
      analysis: {
        analyzer: {
          khz_text: { type: "standard", stopwords: "_none_" }
        }
      }
    },
    mappings: {
      properties: {
        id:        { type: "keyword" },
        type:      { type: "keyword" },
        sourceId:  { type: "long" },
        lang:      { type: "keyword" },
        chunk:     { type: "text", analyzer: "khz_text" },
        tokens:    { type: "integer" },
        title:     { type: "text", fields: { kw: { type: "keyword" } } },
        yearFrom:  { type: "keyword" },
        onView:    { type: "boolean" },
        personSort:{ type: "keyword" },
        categories:{ type: "keyword" },
        systematics:{ type: "keyword" },
        embedding: { type: "dense_vector", dims, index: true, similarity: "cosine" }
      }
    }
  });
}

export async function bulkUpsert(docs: ChunkDoc[]): Promise<{ items: number }> {
  if (!docs.length) return { items: 0 };
  const es = esClient();
  const body = docs.flatMap(d => [
    { index: { _index: ES_INDEX, _id: d.id } },
    d
  ]);
  const resp = await es.bulk({ body, refresh: "wait_for" });
  if (resp.errors) {
    const firstErr = resp.items.find((it: any) => it.index?.error)?.index?.error;
    throw new Error(`Bulk upsert had errors: ${JSON.stringify(firstErr)}`);
  }
  return { items: docs.length };
}

export async function lexicalSearch(q: string, k = 50, filters?: Record<string, any>) {
  const es = esClient();
  const must: any[] = [];
  if (filters?.type) must.push({ term: { type: filters.type } });
  if (typeof filters?.onView === "boolean") must.push({ term: { onView: filters.onView } });
  if (filters?.category) must.push({ term: { categories: filters.category } });
  if (filters?.lang) must.push({ term: { lang: filters.lang } });
  if (filters?.sourceId != null) must.push({ term: { sourceId: Number(filters.sourceId) } });

  const res = await es.search({
    index: ES_INDEX,
    size: k,
    query: {
      bool: {
        must,
        should: [
          { multi_match: { query: q, fields: ["chunk^3", "title^2", "personSort"] } }
        ],
        minimum_should_match: 0
      }
    },
    highlight: { fields: { chunk: {} } }
  });
  return res.hits;
}

export async function knnSearch(embedding: number[], k = 50, filters?: Record<string, any>) {
  const es = esClient();
  const filter: any[] = [];
  if (filters?.type) filter.push({ term: { type: filters.type } });
  if (typeof filters?.onView === "boolean") filter.push({ term: { onView: filters.onView } });
  if (filters?.category) filter.push({ term: { categories: filters.category } });
  if (filters?.lang) filter.push({ term: { lang: filters.lang } });
  if (filters?.sourceId != null) filter.push({ term: { sourceId: Number(filters.sourceId) } });

  const res = await es.search({
    index: ES_INDEX,
    size: k,
    knn: {
      field: "embedding",
      query_vector: embedding,
      k,
      num_candidates: Math.max(100, k * 5),
      filter: filter.length ? { bool: { must: filter } } : undefined
    }
  });
  return res.hits;
}

// Reciprocal Rank Fusion
export function rrfMerge(knn: any, bm25: any, k = 10, c = 60) {
  type Hit = { _id: string; _score: number; _source: any; highlight?: any };
  const map = new Map<string, { src: any; score: number; hi?: any }>();
  const add = (hits: Hit[]) => {
    hits.forEach((h, i) => {
      const curr = map.get(h._id)?.score ?? 0;
      const rrf = 1 / (c + i + 1);
      map.set(h._id, { src: h._source, score: curr + rrf, hi: (h as any).highlight });
    });
  };
  add(knn?.hits ?? []);
  add(bm25?.hits ?? []);
  return Array.from(map.entries())
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, k)
    .map(([id, v]) => ({ id, ...v }));
}
