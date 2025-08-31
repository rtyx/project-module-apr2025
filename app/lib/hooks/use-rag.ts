import { buildApiUrl, getSafeLocale } from '@/app/lib/utils/api-url';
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
    locale?: string;
  }
) {
  const k = opts?.k ?? 8;
  const enabled = (opts?.enabled ?? true) && !!query?.trim();
  const locale = opts?.locale ?? 'de';

  return useQuery({
    queryKey: ['rag', query, k, opts?.lang, opts?.filters, locale],
    enabled,
    queryFn: async () => {
      const res = await fetch(buildApiUrl('rag/query', getSafeLocale(locale)), {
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
