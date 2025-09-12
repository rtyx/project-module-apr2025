import { apiLogger } from '@/app/lib/logger';
import { Lang } from '@/rag/types';
import { transformArtwork } from '@/app/lib/mappers/artwork-mapper';
import type { Artwork } from '@/app/types/artwork';
import type {
  ArtworksResponse,
  ErrorResponse,
} from '@/app/types/api-responses';
import { getCollection } from '@/ingest/mongodb/config';
import { RawArtworkData } from '@/ingest/mongodb/types/artwork';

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

    // Fetch artworks from MongoDB using the $in operator for efficient querying
    const collection = await getCollection('artworks');

    const rawArtworks = (await collection
      .find({ Id: { $in: ids } })
      .toArray()) as unknown as RawArtworkData[];

    // Transform the artworks using the existing transformation system
    const artworks: Artwork[] = rawArtworks
      .map((rawArtwork): Artwork | null => {
        try {
          // Convert MongoDB ObjectId to expected format for transformation
          const objData: RawArtworkData = {
            ...rawArtwork,
            _id: rawArtwork._id
              ? { $oid: rawArtwork._id.toString() }
              : undefined,
          };

          // Transform the data using the artwork transformation system
          return transformArtwork(objData, typedLang);
        } catch (transformError) {
          apiLogger.warn(
            {
              error:
                transformError instanceof Error
                  ? transformError.message
                  : 'Unknown error',
              artworkId: rawArtwork.Id,
            },
            `Failed to transform artwork ${rawArtwork.Id}`
          );
          return null; // Return null for failed transformations
        }
      })
      .filter((artwork): artwork is Artwork => artwork !== null); // Type-safe filter

    const response: ArtworksResponse = {
      artworks,
      total: artworks.length,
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
