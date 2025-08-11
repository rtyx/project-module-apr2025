import { getSignedImageUrl } from '@/app/util/s3';
import { prisma } from '@/app/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const idsParam = searchParams.get('ids');
  const imgSize = searchParams.get('imgSize');

  if (!idsParam) {
    return Response.json(
      { error: 'No artwork IDs provided' },
      { status: 400 }
    );
  }

  try {
    const ids = idsParam.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
    
    if (ids.length === 0) {
      return Response.json({
        artworks: [],
        total: 0
      });
    }

    // Fetch artworks by IDs
    const artworks = await prisma.artwork.findMany({
      where: {
        id: {
          in: ids
        }
      },
      orderBy: {
        title: 'asc'
      }
    });

    // Process image URLs for artworks that have images
    const processedArtworks = await Promise.all(
      artworks.map(async (artwork: any) => {
        if (!artwork.hasImageInS3) {
          return artwork;
        }

        // Use the artwork ID directly instead of the unreliable multimediaReference
        let url = `img/${artwork.id}.jpg`;

        if (imgSize === '200') {
          url = `thumbnails_200/${artwork.id}.jpg`;
        }

        if (imgSize === '400') {
          url = `thumbnails_400/${artwork.id}.jpg`;
        }

        if (imgSize === '514') {
          url = `thumbnails_514/${artwork.id}.jpg`;
        }

        return ({
          ...artwork,
          imageUrl: await getSignedImageUrl(url)
        });
      })
    );

    return Response.json({
      artworks: processedArtworks,
      total: processedArtworks.length
    });
  } catch (error) {
    console.error('Error fetching artworks by IDs:', error);
    return Response.json(
      { error: 'Failed to fetch artworks' },
      { status: 500 }
    );
  }
}
