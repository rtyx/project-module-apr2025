import { apiLogger } from '@/app/lib/logger';
import { OpenAIEmbeddings } from '@/rag/embeddings';
import { hybridSearch } from '@/rag/stores/es';
import { Lang } from '@/rag/types';

/**
 * Configuration for semantic search
 */
export interface SemanticSearchConfig {
  /** Maximum number of results to return */
  maxResults?: number;
  /** Language for search */
  lang: Lang;
}

/**
 * Result of semantic search containing artwork IDs
 */
export interface SemanticSearchResult {
  /** Array of unique artwork IDs found */
  artworkIds: number[];
  /** Number of search results processed */
  totalResults: number;
}

/**
 * Performs semantic search using RAG system and extracts artwork IDs
 *
 * @param query - Search query string
 * @param config - Search configuration
 * @returns Promise<SemanticSearchResult> - Search results with artwork IDs
 *
 * @example
 * ```typescript
 * const result = await performSemanticSearch('impressionist landscape paintings', {
 *   lang: 'en',
 *   maxResults: 20
 * });
 * console.log(`Found ${result.artworkIds.length} artworks`);
 * ```
 */
export async function performSemanticSearch(
  query: string,
  config: SemanticSearchConfig
): Promise<SemanticSearchResult> {
  const { lang, maxResults = 20 } = config;

  try {
    // Check if OpenAI API key is available
    if (!process.env.OPENAI_API_KEY) {
      apiLogger.warn('OpenAI API key not found, skipping semantic search');
      return {
        artworkIds: [],
        totalResults: 0,
      };
    }

    // Initialize embeddings client
    const embeddings = new OpenAIEmbeddings();

    // Generate query embedding
    const queryEmbedding = await embeddings.embed([query]);

    // Perform hybrid search with filters for artworks only
    const searchResults = await hybridSearch(
      query,
      queryEmbedding[0],
      maxResults,
      { type: 'artwork', lang },
      {
        vectorWeight: 0.6,
        lexicalWeight: 0.4,
        maxResults,
      }
    );

    // Extract unique artwork IDs from search results
    const artworkIds = new Set<number>();

    // Debug: Log the search results structure
    apiLogger.debug(
      {
        query,
        searchResultsCount: searchResults.length,
        sampleResults: searchResults.slice(0, 3).map(r => ({
          id: r.id,
          score: r.score,
          srcType: r.src?.type,
          srcSourceId: r.src?.sourceId,
          srcId: r.src?.id,
        })),
      },
      'Semantic search results structure'
    );

    for (const result of searchResults) {
      // Extract artwork IDs from artworkIds array for artwork documents
      if (
        result.src?.type === 'artwork' &&
        result.src?.artworkIds &&
        Array.isArray(result.src.artworkIds)
      ) {
        for (const artworkId of result.src.artworkIds) {
          const id = typeof artworkId === 'string' ? parseInt(artworkId, 10) : artworkId;
          if (!isNaN(id)) {
            artworkIds.add(id);
          }
        }
      }
    }

    return {
      artworkIds: Array.from(artworkIds),
      totalResults: searchResults.length,
    };
  } catch (error) {
    apiLogger.error(
      {
        error: error instanceof Error ? error.message : 'Unknown error',
        query,
        lang,
        stack: error instanceof Error ? error.stack : undefined,
      },
      'Error performing semantic search'
    );

    // Return empty result on error to allow fallback to regular search
    return {
      artworkIds: [],
      totalResults: 0,
    };
  }
}
