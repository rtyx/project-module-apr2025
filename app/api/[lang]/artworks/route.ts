import { apiLogger } from '@/app/lib/logger';
import { solrClient, transformSolrArtwork } from '@/app/lib/solr';
import { Lang } from '@/rag/types';
import type {
  ArtworksResponse,
  ErrorResponse,
} from '@/app/types/api-responses';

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

  const typedLang = lang as Lang;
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
    const result = await solrClient.searchArtworks(solrParams);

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
