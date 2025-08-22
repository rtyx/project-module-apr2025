import type { ChunkDoc } from "./types";

// Index name constant (shared)
export const ES_INDEX = "khz-chunks";

// Stubs that compile; real logic will be added in later steps.
export async function ensureIndex(_dims: number): Promise<void> {
  // noop for now
}

export async function bulkUpsert(docs: ChunkDoc[]): Promise<{ items: number }> {
  // pretend success to keep scripts testable before ES wiring
  return { items: docs.length };
}

export async function lexicalSearch(_q: string, _k = 50, _filters?: Record<string, any>) {
  return { hits: [] };
}

export async function knnSearch(_embedding: number[], _k = 50, _filters?: Record<string, any>) {
  return { hits: [] };
}

// Simple reciprocal-rank-fusion scaffold
export function rrfMerge(knn: any, bm25: any, k = 10, c = 60) {
  const map = new Map<string, { src: any; score: number }>();
  const add = (hits: any[]) =>
    hits.forEach((h: any, i: number) => {
      const id = h?._id || h?._source?.id || String(i);
      const curr = map.get(id)?.score ?? 0;
      const rrf = 1 / (c + i + 1);
      map.set(id, { src: h?._source ?? h, score: curr + rrf });
    });
  add(knn?.hits ?? []);
  add(bm25?.hits ?? []);
  return Array.from(map.entries())
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, k)
    .map(([id, v]) => ({ id, ...v }));
}
