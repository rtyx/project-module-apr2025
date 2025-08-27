import { useQuery } from '@tanstack/react-query';

export type RagFilters = Partial<{
  type: 'artwork' | 'person';
  onView: boolean;
  category: string;
  lang: 'en' | 'de';
}>;

interface RagResult {
  id: string;
  type: 'artwork' | 'person';
  sourceId: number;
  lang: 'en' | 'de';
  title?: string;
  snippet?: string;
  score: number;
  highlights?: string[];
  metadata?: Record<string, unknown>;
}

export function useRag(
  query: string,
  opts?: {
    k?: number;
    lang?: 'en' | 'de';
    filters?: RagFilters;
    enabled?: boolean;
  }
) {
  const k = opts?.k ?? 8;
  const enabled = (opts?.enabled ?? true) && !!query?.trim();

  return useQuery({
    queryKey: ['rag', query, k, opts?.lang, opts?.filters],
    enabled,
    queryFn: async () => {
      const res = await fetch('/api/rag/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          q: query,
          k,
          lang: opts?.lang,
          filters: opts?.filters,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      return json as { results: RagResult[] };
    },
  });
}
