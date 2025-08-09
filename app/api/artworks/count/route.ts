import { searchArtworksWithFallback } from '@/app/lib/elasticsearch/fallback';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const search = searchParams.get('search');
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const withImages = searchParams.get('withImages');
  const artist = searchParams.get('artist');
  const categories: string[] = searchParams.get('categories')?.split(',') || [];
  const keywords: string[] = searchParams.get('keywords')?.split(',') || [];

  try {
    // Get just the count with a minimal page size
    const result = await searchArtworksWithFallback({
      search: search || undefined,
      page: 1,
      pageSize: 1, // Just get 1 result to get the total count
      from: from ? parseInt(from) : undefined,
      to: to ? parseInt(to) : undefined,
      withImages: withImages === 'true',
      artist: artist || undefined,
      categories: categories.length > 0 ? categories : undefined,
      keywords: keywords.length > 0 ? keywords : undefined,
    });

    return Response.json({
      total: result.total
    });
  } catch (error) {
    console.error('Error counting artworks:', error);
    return Response.json(
      { error: 'Failed to count artworks' },
      { status: 500 }
    );
  }
}
