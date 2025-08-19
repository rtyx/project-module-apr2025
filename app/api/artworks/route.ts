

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

  try {
    // TODO: Replace with Zetcom API calls
    // For now, return empty result until Zetcom integration is implemented
    const result = {
      artworks: [],
      total: 0
    };

    // TODO: Process image URLs for Zetcom API integration
    // For now, return artworks without image processing
    const artworks = result.artworks.map((artwork: any) => ({
      ...artwork,
      imageUrl: null
    }));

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