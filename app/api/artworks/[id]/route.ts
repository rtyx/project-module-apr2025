import { NextRequest, NextResponse } from 'next/server';
import { getArtwork } from '@/app/lib/artworks';
import { getSignedImageUrl } from '@/app/lib/utils';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const artworkId = parseInt(id);
    
    if (isNaN(artworkId)) {
      return NextResponse.json(
        { error: 'Invalid artwork ID' },
        { status: 400 }
      );
    }

    const artwork = await getArtwork(artworkId);
    
    // Add signed S3 URL for the artwork image
    const artworkWithImage = {
      ...artwork,
      imageUrl: await getSignedImageUrl(`img/${artworkId}.jpg`)
    };
    
    return NextResponse.json({ artwork: artworkWithImage });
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