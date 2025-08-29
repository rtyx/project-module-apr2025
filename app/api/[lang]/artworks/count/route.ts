import { apiLogger } from '@/app/lib/logger';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const search = searchParams.get('search');
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const withImages = searchParams.get('withImages');
  const person = searchParams.get('person');
  const categories: string[] = searchParams.get('categories')?.split(',') || [];
  const keywords: string[] = searchParams.get('keywords')?.split(',') || [];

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
