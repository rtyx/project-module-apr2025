import { searchArtistsWithFallback } from '@/app/lib/elasticsearch/fallback';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const search = searchParams.get('search');
  const nationality = searchParams.get('nationality');
  const gender = searchParams.get('gender');

  try {
    const result = await searchArtistsWithFallback({
      search: search || undefined,
      page,
      pageSize: limit,
      nationality: nationality || undefined,
      gender: gender || undefined,
    });

    return Response.json({
      data: result.artists,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    console.error('Error searching artists:', error);
    return Response.json(
      { error: 'Failed to search artists' },
      { status: 500 }
    );
  }
} 