import { getSignedImageUrl } from '@/app/util/s3';
import { searchArtworksWithFallback } from '@/app/lib/elasticsearch/fallback';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = parseInt(searchParams.get('pageSize') || '12');
  const search = searchParams.get('search');
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const withImages = searchParams.get('withImages');
  const artist = searchParams.get('artist');
  
  // Parse artist parameter as integer - it should always be an ID
  const artistId = artist ? parseInt(artist) : undefined;
  const imgSize = searchParams.get('imgSize');
  const categories: string[] = searchParams.get('categories')?.split(',') || [];
  const keywords: string[] = searchParams.get('keywords')?.split(',') || [];

  // Check if this request would exceed Elasticsearch limits
  const skip = (page - 1) * pageSize;
  const maxResultWindow = 50000; // Can be configured via elasticsearch:configure-limits script
  if (skip + pageSize > maxResultWindow) {
    console.warn(`Request would exceed Elasticsearch max_result_window (${skip + pageSize} > ${maxResultWindow}). Using fallback.`);
  }

  try {
    // Use Elasticsearch for search with fallback
    const result = await searchArtworksWithFallback({
      search: search || undefined,
      page,
      pageSize,
      from: from ? parseInt(from) : undefined,
      to: to ? parseInt(to) : undefined,
      withImages: withImages === 'true',
      artist: artistId, // Always pass as integer ID
      categories: categories.length > 0 ? categories : undefined,
      keywords: keywords.length > 0 ? keywords : undefined,
    });

    // Process image URLs for artworks that have images
    const artworks = await Promise.all(
      result.artworks.map(async (artwork: any) => {
        // Since we're filtering by hasImageInS3 in the search, all returned artworks should have images
        // Use the artwork ID directly instead of the unreliable multimediaReference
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
      artworks,
      total: result.total
    });
  } catch (error) {
    console.error('Error searching artworks:', error);
    return Response.json(
      { error: 'Failed to search artworks' },
      { status: 500 }
    );
  }
} 