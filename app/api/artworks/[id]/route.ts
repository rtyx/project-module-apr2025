import { NextRequest, NextResponse } from 'next/server';
import { getArtwork } from '@/app/lib/artworks';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid artwork ID' },
        { status: 400 }
      );
    }

    const artwork = await getArtwork(id);
    return NextResponse.json(artwork);
  } catch (error) {
    if (error instanceof Error && error.message === 'Artwork not found') {
      return NextResponse.json(
        { error: 'Artwork not found' },
        { status: 404 }
      );
    }
    
    console.error('Error fetching artwork:', error);
    return NextResponse.json(
      { error: 'Failed to fetch artwork' },
      { status: 500 }
    );
  }
} 