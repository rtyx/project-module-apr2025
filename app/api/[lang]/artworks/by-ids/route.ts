import { apiLogger } from '@/app/lib/logger';
import { Lang } from '@/app/lib/rag/types';
import { transformArtwork } from '@/app/lib/transforms/artwork-transform';
import type { Obj } from '@/app/lib/types';
import { getCollection } from '@/mongodb/config';

export async function GET(request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const { searchParams } = new URL(request.url);
  const idsParam = searchParams.get('ids');
  

  if (!idsParam) {
    return Response.json({ error: 'No artwork IDs provided' }, { status: 400 });
  }

  try {
    const ids = idsParam
      .split(',')
      .map(id => id.trim())
      .filter(id => id.length > 0)
      .map(id => parseInt(id))
      .filter(id => !isNaN(id));

    if (ids.length === 0) {
      return Response.json({
        artworks: [],
        total: 0,
      });
    }

    // Fetch artworks from MongoDB using the $in operator for efficient querying
    const collection = await getCollection('artworks');
    
    const rawArtworks = await collection
      .find({ Id: { $in: ids } })
      .toArray() as unknown as Obj[];

    // Transform the artworks using the existing transformation system
    const artworks = rawArtworks
      .map(rawArtwork => {
        try {
          // Convert MongoDB ObjectId to expected format for transformation
          const objData = {
            ...rawArtwork,
            _id: rawArtwork._id ? { $oid: rawArtwork._id.toString() } : undefined
          } as any;
          
          // Transform the data using the artwork transformation system
          return transformArtwork(objData, lang as Lang);
        } catch (transformError) {
          apiLogger.warn({ 
            error: transformError instanceof Error ? transformError.message : 'Unknown error',
            artworkId: rawArtwork.Id 
          }, `Failed to transform artwork ${rawArtwork.Id}`);
          return null; // Return null for failed transformations
        }
      })
      .filter(artwork => artwork !== null); // Filter out failed transformations

    return Response.json({
      artworks,
      total: artworks.length,
    });
  } catch (error) {
    apiLogger.error({ 
      error: error instanceof Error ? error.message : 'Unknown error',
      idsParam,
      stack: error instanceof Error ? error.stack : undefined
    }, 'Error fetching artworks by IDs from MongoDB');
    
    return Response.json(
      { error: 'Failed to fetch artworks' },
      { status: 500 }
    );
  }
}
