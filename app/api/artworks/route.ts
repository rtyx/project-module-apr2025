import { NextRequest, NextResponse } from 'next/server';
import { getArtworks } from '@/app/lib/artworks';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const technique = searchParams.get('technique') || '';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';
    const movement = searchParams.get('movement') || '';
    const keyword = searchParams.get('keyword') || '';

    const filters = {
      category,
      technique,
      dateFrom,
      dateTo,
      movement,
      keyword,
    };

    const result = await getArtworks(search, page, filters);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching artworks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch artworks' },
      { status: 500 }
    );
  }
} 