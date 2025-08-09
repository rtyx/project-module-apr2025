import { NextRequest, NextResponse } from 'next/server';
import ColorThief from 'colorthief';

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
    
    // Fetch the image
    const imageResponse = await fetch(imageUrl);
    if (!imageResponse.ok) {
      throw new Error(`Failed to fetch image: ${imageResponse.status}`);
    }
    
    const imageBuffer = await imageResponse.arrayBuffer();
    const colorThief = new ColorThief();
    
    // Extract color palette using ColorThief
    const palette = colorThief.getPalette(Buffer.from(imageBuffer), 8, 10);
    
    // Convert to our RGB format
    const colors = palette.map(([r, g, b]: [number, number, number]) => ({
      r: Math.round(r),
      g: Math.round(g),
      b: Math.round(b)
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
