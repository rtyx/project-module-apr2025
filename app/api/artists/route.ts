

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const search = searchParams.get('search');

  try {
    // TODO: Replace with Zetcom API calls
    // For now, return empty result until Zetcom integration is implemented
    const result = {
      artists: [],
      total: 0
    };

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