import { NextRequest, NextResponse } from 'next/server';
import { getArtist } from '@/app/lib/artists';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid artist ID' },
        { status: 400 }
      );
    }

    const artist = await getArtist(id);
    return NextResponse.json(artist);
  } catch (error) {
    if (error instanceof Error && error.message === 'Artist not found') {
      return NextResponse.json(
        { error: 'Artist not found' },
        { status: 404 }
      );
    }
    
    console.error('Error fetching artist:', error);
    return NextResponse.json(
      { error: 'Failed to fetch artist' },
      { status: 500 }
    );
  }
} 