import { NextRequest, NextResponse } from 'next/server';
import { getArtists } from '@/app/lib/artists';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const search = searchParams.get('search') || '';
    
    const result = await getArtists(search, page);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching artists:', error);
    return NextResponse.json(
      { error: 'Failed to fetch artists' },
      { status: 500 }
    );
  }
} 