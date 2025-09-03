import { apiLogger } from '@/app/lib/logger';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const _search = searchParams.get('search');
  const _from = searchParams.get('from');
  const _to = searchParams.get('to');
  const _withImages = searchParams.get('withImages');
  const _person = searchParams.get('person');
  const _categories: string[] =
    searchParams.get('categories')?.split(',') || [];
  const _keywords: string[] = searchParams.get('keywords')?.split(',') || [];

  try {
    // TODO: Replace with Zetcom API calls
    // For now, return 0 until Zetcom integration is implemented
    const result = {
      total: 0,
    };

    return Response.json({
      total: result.total,
    });
  } catch (error) {
    apiLogger.error({ error }, 'Error counting artworks');
    return Response.json(
      { error: 'Failed to count artworks' },
      { status: 500 }
    );
  }
}
