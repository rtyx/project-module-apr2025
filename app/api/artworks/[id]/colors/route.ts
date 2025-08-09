import { NextRequest, NextResponse } from 'next/server';
import { Vibrant } from 'node-vibrant/node';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // First get the artwork to get the image URL
    const artworkResponse = await fetch(`${request.nextUrl.origin}/api/artworks/${id}`);
    if (!artworkResponse.ok) {
      return NextResponse.json({ error: 'Artwork not found' }, { status: 404 });
    }
    
    const artworkData = await artworkResponse.json();
    const imageUrl = artworkData.artwork?.imageUrl;
    
    if (!imageUrl) {
      return NextResponse.json({ error: 'No image URL found' }, { status: 404 });
    }
    
    // Use node-vibrant to extract color palette
    const palette = await Vibrant.from(imageUrl).getPalette();
    
    // Convert vibrant palette to our format, filtering out null values
    const colors = Object.values(palette)
      .filter((swatch): swatch is NonNullable<typeof swatch> => swatch !== null)
      .map(swatch => ({
        r: Math.round(swatch.r),
        g: Math.round(swatch.g),
        b: Math.round(swatch.b)
      }));
    
    console.log(`Extracted colors for artwork ${id}:`, colors.map(c => `rgb(${c.r},${c.g},${c.b})`));
    
    return NextResponse.json({ colors });
  } catch (error) {
    console.error('Error extracting colors:', error);
    
    return NextResponse.json(
      { error: 'Failed to extract colors from image' }, 
      { status: 500 }
    );
  }
}
