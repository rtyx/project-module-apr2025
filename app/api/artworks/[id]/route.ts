import { NextRequest, NextResponse } from 'next/server';
import { getArtwork } from '@/app/lib/artworks';
import { getSignedImageUrl } from '@/app/util/s3';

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
    // Use the artwork ID directly instead of the unreliable multimediaReference
    let imageUrl = null;
    if (artwork.hasImageInS3) {
      imageUrl = await getSignedImageUrl(`img/${artworkId}.jpg`);
    }
    
    const artworkWithImage = {
      ...artwork,
      imageUrl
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