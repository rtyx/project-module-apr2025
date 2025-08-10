import { NextRequest, NextResponse } from 'next/server';
import { getArtist } from '@/app/lib/artists';
import { getArtworksByArtist } from '@/app/lib/artworks';
import { getSignedImageUrl } from '@/app/util/s3';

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
    
    // Generate signed image URLs for artworks
    const artworksWithImages = await Promise.all(
      artworks.map(async (artwork) => {
        let imageUrl = null;
        if (artwork.hasImageInS3) {
          // Use the artwork ID directly instead of the unreliable multimediaReference
          imageUrl = await getSignedImageUrl(`img/${artwork.id}.jpg`);
        }
        
        return {
          ...artwork,
          imageUrl
        };
      })
    );
    
    const artistWithArtworks = {
      ...artist,
      artworks: artworksWithImages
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