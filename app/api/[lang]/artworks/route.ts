import { apiLogger } from '@/app/lib/logger';
import { solrClient, transformSolrArtwork } from '@/app/lib/solr';
import { Lang } from '@/rag/types';
import { hybridSearch } from '@/rag/stores/es';
import { OpenAIEmbeddings } from '@/rag/embeddings';
import type {
  ArtworksResponse,
  ErrorResponse,
} from '@/app/types/api-responses';

/**
 * Performs semantic search using RAG system and extracts artwork IDs
 */
async function performSemanticSearch(
  query: string,
  lang: Lang,
  k: number = 20
): Promise<number[]> {
  try {
    // Initialize embeddings client
    const embeddings = new OpenAIEmbeddings();

    // Generate query embedding
    const queryEmbedding = await embeddings.embed([query]);

    // Perform hybrid search with filters for artworks only
    const searchResults = await hybridSearch(
      query,
      queryEmbedding[0],
      k,
      { type: 'artwork', lang },
      {
        vectorWeight: 0.6,
        lexicalWeight: 0.4,
        maxResults: k,
      }
    );

    // Extract unique artwork IDs from search results
    const artworkIds = new Set<number>();

    for (const result of searchResults) {
      if (result.src?.type === 'artwork' && result.src?.sourceId) {
        const id =
          typeof result.src.sourceId === 'string'
            ? parseInt(result.src.sourceId, 10)
            : result.src.sourceId;

        if (!isNaN(id)) {
          artworkIds.add(id);
        }
      }
    }

    return Array.from(artworkIds);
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

    // Return empty array on error to fall back to regular Solr search
    return [];
  }
}

/**
 * Checks if a query is complex (2 or more words)
 */
function isComplexQuery(query: string): boolean {
  if (!query || query.trim().length === 0) return false;
  const words = query.trim().split(/\s+/);
  return words.length >= 2;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ lang: string }> }
): Promise<Response> {
  const { lang } = await params;

  // Validate and type-cast the lang parameter
  if (lang !== 'de' && lang !== 'en') {
    const errorResponse: ErrorResponse = {
      error: 'Invalid language parameter',
      message: 'Language must be "de" or "en"',
    };
    return Response.json(errorResponse, { status: 400 });
  }

  const { searchParams } = new URL(request.url);

  // Check if this is a request for specific artwork IDs
  const idsParam = searchParams.get('ids');

  if (idsParam !== null) {
    // Handle artwork by IDs request
    try {
      const ids = idsParam
        .split(',')
        .map(id => id.trim())
        .filter(id => id.length > 0)
        .map(id => parseInt(id))
        .filter(id => !isNaN(id));

      if (ids.length === 0) {
        const response: ArtworksResponse = {
          artworks: [],
          total: 0,
        };
        return Response.json(response);
      }

      // Use Solr client to fetch artworks by IDs
      const result = await solrClient.findArtworksByIds(ids);

      // Transform Solr artworks to match our existing Artwork interface
      const artworks = result.artworks.map(transformSolrArtwork);

      const response: ArtworksResponse = {
        artworks,
        total: result.total,
      };
      return Response.json(response);
    } catch (error) {
      apiLogger.error(
        {
          error: error instanceof Error ? error.message : 'Unknown error',
          idsParam,
          stack: error instanceof Error ? error.stack : undefined,
        },
        'Error fetching artworks by IDs from Solr'
      );

      const errorResponse: ErrorResponse = {
        error: 'Failed to fetch artworks',
        message: 'An internal server error occurred while fetching artworks',
        details: { idsParam },
      };
      return Response.json(errorResponse, { status: 500 });
    }
  }

  // Handle regular search request
  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = parseInt(searchParams.get('pageSize') || '12');
  const q = searchParams.get('q');
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const withImages = searchParams.get('withImages');
  const person = searchParams.get('person');

  // Parse person parameter as integer - it should always be an ID
  const artistId = person ? parseInt(person) : undefined;
  const categories: string[] = searchParams.get('categories')?.split(',') || [];
  const keywords: string[] = searchParams.get('keywords')?.split(',') || [];
  const artisticMovements: string[] =
    searchParams.get('artisticMovements')?.split(',') || [];
  const provenanceStatuses: string[] =
    searchParams.get('provenanceStatuses')?.split(',') || [];

  try {
    let result;

    // Check if this is a complex query (2+ words) and use semantic search
    if (q && isComplexQuery(q)) {
      apiLogger.info({ query: q }, 'Using semantic search for complex query');

      // Perform semantic search to get artwork IDs
      const artworkIds = await performSemanticSearch(q, lang as Lang, 50);

      if (artworkIds.length > 0) {
        // Get artworks by IDs from Solr
        const solrResult = await solrClient.findArtworksByIds(artworkIds);

        // Apply additional filters if specified
        let filteredArtworks = solrResult.artworks;

        // Apply date filters
        if (from || to) {
          const fromYear = from ? parseInt(from) : undefined;
          const toYear = to ? parseInt(to) : undefined;

          filteredArtworks = filteredArtworks.filter(artwork => {
            const artworkYear = artwork.dateSort;
            if (!artworkYear) return true;

            const year = parseInt(artworkYear.toString());
            if (isNaN(year)) return true;

            if (fromYear && year < fromYear) return false;
            if (toYear && year > toYear) return false;
            return true;
          });
        }

        // Apply other filters
        if (withImages === 'true') {
          filteredArtworks = filteredArtworks.filter(
            artwork => artwork.imageUrl
          );
        }

        if (artistId) {
          filteredArtworks = filteredArtworks.filter(
            artwork => artwork.persons && artwork.persons.includes(artistId)
          );
        }

        // Apply pagination
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        const paginatedArtworks = filteredArtworks.slice(start, end);

        result = {
          artworks: paginatedArtworks,
          total: filteredArtworks.length,
          facets: solrResult.facets || {},
        };
      } else {
        // No results from semantic search, return empty result
        result = {
          artworks: [],
          total: 0,
          facets: {},
        };
      }
    } else {
      // Use regular Solr search for simple queries or when no query
      apiLogger.info(
        { query: q },
        'Using regular Solr search for simple query'
      );

      // Build Solr search parameters
      const solrParams = {
        query: q || undefined,
        pageSize,
        start: (page - 1) * pageSize,
        dateFrom: from ? parseInt(from) : undefined,
        dateTo: to ? parseInt(to) : undefined,
        withImages: withImages || undefined,
        artistId,
        categories: categories.length > 0 ? categories : undefined,
        keywords: keywords.length > 0 ? keywords : undefined,
        artisticMovements:
          artisticMovements.length > 0 ? artisticMovements : undefined,
        provenanceStatuses:
          provenanceStatuses.length > 0 ? provenanceStatuses : undefined,
      };

      // Search artworks using Solr
      result = await solrClient.searchArtworks(solrParams);
    }

    // Transform Solr artworks to match our existing Artwork interface
    const artworks = result.artworks.map(transformSolrArtwork);

    return Response.json({
      artworks,
      total: result.total,
      facets: result.facets,
      pagination: {
        page,
        limit: pageSize,
        total: result.total,
        totalPages: Math.ceil(result.total / pageSize),
      },
    });
  } catch (error) {
    apiLogger.error({ error }, 'Error searching artworks');
    return Response.json(
      { error: 'Failed to search artworks' },
      { status: 500 }
    );
  }
}
