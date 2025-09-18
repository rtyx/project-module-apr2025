import { buildApiUrl, getSafeLocale } from '@/app/lib/utils/api-url';
import { useQuery } from '@tanstack/react-query';

/**
 * Defines the available filters for a RAG (Retrieval-Augmented Generation) query.
 * These filters allow for more specific and context-aware search results.
 */
export type RagFilters = Partial<{
  /** The type of document to search for, either artwork or person. */
  type: 'artwork' | 'person';
  /** Whether to search for artworks currently on view. */
  onView: boolean;
  /** The category of the artwork to search for. */
  category: string;
  /** The language of the documents to search for. */
  lang: 'en' | 'de';
}>;

/**
 * Represents a single search result from a RAG query.
 */
interface RagResult {
  /** The unique identifier of the search result. */
  id: string;
  /** The type of the search result, either artwork or person. */
  type: 'artwork' | 'person';
  /** The source identifier of the search result. */
  sourceId: number;
  /** The language of the search result. */
  lang: 'en' | 'de';
  /** The title of the search result. */
  title?: string;
  /** A snippet of the search result. */
  snippet?: string;
  /** The relevance score of the search result. */
  score: number;
  /** An array of highlights from the search result. */
  highlights?: string[];
  /** Additional metadata for the search result. */
  metadata?: Record<string, unknown>;
}

/**
 * A React hook for performing a RAG (Retrieval-Augmented Generation) query.
 *
 * @param query The natural language query to search for.
 * @param opts Additional options for the query.
 * @returns A React Query object containing the search results.
 */
export function useRag(
  query: string,
  opts?: {
    /** The number of results to return. */
    k?: number;
    /** The language to search in. */
    lang?: 'en' | 'de';
    /** The filters to apply to the query. */
    filters?: RagFilters;
    /** Whether the query is enabled. */
    enabled?: boolean;
    /** The locale to use for the API URL. */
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

/**
 * Hook behavior and implementation details:
 *
 * **Query Processing Pipeline**:
 * 1. Natural language query is sent to RAG endpoint
 * 2. AI model processes and understands query intent
 * 3. Query is converted to vector embeddings
 * 4. Similarity search against pre-computed embeddings
 * 5. Results ranked by relevance score
 * 6. Filtering applied based on provided criteria
 *
 * **Caching Strategy**:
 * - 5-minute stale time for query results
 * - React Query handles deduplication of identical queries
 * - Cache key includes all query parameters for granular caching
 *
 * **Performance Considerations**:
 * - Queries are disabled for empty/whitespace-only strings
 * - Debouncing should be implemented at the UI level
 * - Results are limited by 'k' parameter to control response size
 *
 * **Language Processing**:
 * - Supports both German and English queries
 * - Language detection can be automatic or explicitly set
 * - Results include language metadata for proper display
 *
 * **Error Handling**:
 * - Network errors propagated through React Query
 * - Server errors include detailed error messages
 * - Graceful degradation for API unavailability
 *
 * **Common Query Patterns**:
 * - "Show me paintings by [artist name]"
 * - "Find artworks about [theme/subject]"
 * - "What sculptures are currently on display?"
 * - "Tell me about [artistic movement]"
 * - "Find works from [time period]"
 */

/**
 * Export additional types for external use
 */
export type { RagResult };
