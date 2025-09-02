import { roughTokens } from '../../data/transform/chunk';
import type { ContextDoc } from '../../prompts';
import type { Lang } from '../types';

/** Select top docs within a rough token budget. */
export function selectContext(
  docs: Array<{
    id: string;
    type: 'artwork' | 'person' | 'external';
    sourceId: number;
    lang: Lang;
    title?: string;
    chunk: string;
    score?: number;
    metadata?: any;
  }>,
  maxTokens: number
): ContextDoc[] {
  // Sort by score desc if present, else keep order
  // Only include documents with reasonable relevance scores
  const filtered = docs.filter(d => !d.score || d.score >= 0.1); // Basic quality threshold
  const sorted = filtered.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const out: ContextDoc[] = [];
  let used = 0;

  for (const d of sorted) {
    const t = Math.max(40, roughTokens(d.chunk)); // minimum accounting
    if (used + t > maxTokens) break;
    used += t;
    out.push({
      id: d.id,
      type: d.type,
      sourceId: d.sourceId,
      lang: d.lang,
      title: d.title,
      text: d.chunk,
      score: d.score,
      meta: d.metadata,
    });
  }
  return out;
}
