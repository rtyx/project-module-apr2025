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

    // Check if imgSize parameter is provided
    const { searchParams } = new URL(request.url);
    const imgSize = searchParams.get('imgSize');

    const artwork = await getArtwork(artworkId);
    
    // Add signed S3 URL for the artwork image
    // Use the artwork ID directly instead of the unreliable multimediaReference
    let imageUrl = null;
    if (artwork.hasImageInS3) {
      // Determine which image size to use
      let url = `img/${artworkId}.jpg`; // Default to full resolution
      
      if (imgSize === '200') {
        url = `thumbnails_200/${artworkId}.jpg`;
      } else if (imgSize === '400') {
        url = `thumbnails_400/${artworkId}.jpg`;
      } else if (imgSize === '514') {
        url = `thumbnails_514/${artworkId}.jpg`;
      }
      
      imageUrl = await getSignedImageUrl(url);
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