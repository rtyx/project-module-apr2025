import { NextRequest, NextResponse } from 'next/server';
import { getArtist } from '@/app/lib/artists';
import { getArtworksByArtist } from '@/app/lib/artworks';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const artistId = parseInt(id);
    
    if (isNaN(artistId)) {
      return NextResponse.json(
        { error: 'Invalid artist ID' },
        { status: 400 }
      );
    }

    const artist = await getArtist(artistId);
    const artworks = await getArtworksByArtist(artistId);
    
    const artistWithArtworks = {
      ...artist,
      artworks
    };
    
    return NextResponse.json({ artist: artistWithArtworks });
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