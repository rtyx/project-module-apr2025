import { Client } from "@elastic/elasticsearch";
import type { ChunkDoc } from "./types";

export const ES_INDEX = "khz-chunks";

export function buildFilterClauses(filters?: any) {
  const must: any[] = [];
  if (!filters) return must;
  const addTerms = (field: string, val: any) => {
    if (val == null) return;
    const arr = Array.isArray(val) ? val : [val];
    if (arr.length) must.push({ terms: { [field]: arr } });
  };
  const addTerm = (field: string, val: any) => {
    if (val == null) return;
    must.push({ term: { [field]: val } });
  };
  // supported filters
  addTerms("type", filters.type);
  addTerms("sourceId", filters.sourceId);
  addTerms("lang", filters.lang);
  if (filters.section) addTerms("section", filters.section);
  // add more as needed
  return must;
}

export function esClient() {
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
        section:        { type: "keyword" },
        entities:        { type: "keyword" },
        currentLocation:{ type: "text" },
        creditline:     { type: "text" },
        embedding: { type: "dense_vector", dims, index: true, similarity: "cosine" }
      }
    }
  });
}

export async function bulkUpsert(docs: ChunkDoc[], refresh = false): Promise<{ items: number }> {
  if (!docs.length) return { items: 0 };
  const es = esClient();
  const body = docs.flatMap(d => [
    { index: { _index: ES_INDEX, _id: d.id } },
    d
  ]);
  const resp = await es.bulk({ body, refresh: refresh ? "wait_for" : false });
  if (resp.errors) {
    const firstErr = resp.items.find((it: any) => it.index?.error)?.index?.error;
    throw new Error(`Bulk upsert had errors: ${JSON.stringify(firstErr)}`);
  }
  return { items: docs.length };
}

export async function lexicalSearch(q: string, k = 50, filters?: Record<string, any>) {
  const es = esClient();
  const must = buildFilterClauses(filters);
  const body: any = {
    size: k,
    query: {
      bool: {
        must: [
          {
            multi_match: {
              query: q,
              fields: ["chunk^4", "title^2", "categories", "systematics"],
              type: "most_fields"
            }
          }
        ],
        filter: must
      }
    },
    highlight: { fields: { chunk: {} } }
  };

  const res = await es.search({
    index: ES_INDEX,
    ...body
  });
  return res.hits;
}

export async function knnSearch(embedding: number[], k = 50, filters?: Record<string, any>) {
  const es = esClient();
  const filter = { bool: { must: buildFilterClauses(filters) } };
  const body: any = {
    knn: {
      field: "embedding",
      query_vector: embedding,
      k,
      num_candidates: Math.max(k * 8, 200),
      filter
    },
    _source: true,
    size: k
  };

  const res = await es.search({
    index: ES_INDEX,
    ...body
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

export async function refreshIndex(): Promise<void> {
  const es = esClient();
  await es.indices.refresh({ index: ES_INDEX });
}
