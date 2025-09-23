import { apiLogger } from '@/app/lib/logger';
import { ArtworkRepository } from '@/app/lib/repositories/artwork-repository';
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
  const idsParam = searchParams.get('ids');

  if (!idsParam) {
    const errorResponse: ErrorResponse = {
      error: 'No artwork IDs provided',
      message: 'The ids parameter is required',
    };
    return Response.json(errorResponse, { status: 400 });
  }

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

    // Use the artwork repository to fetch and transform artworks
    const artworkRepository = new ArtworkRepository();
    const result = await artworkRepository.findByIds({
      ids,
      lang: typedLang,
    });

    const response: ArtworksResponse = {
      artworks: result.artworks,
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
      'Error fetching artworks by IDs from MongoDB'
    );

    const errorResponse: ErrorResponse = {
      error: 'Failed to fetch artworks',
      message: 'An internal server error occurred while fetching artworks',
      details: { idsParam },
    };
    return Response.json(errorResponse, { status: 500 });
  }
}
