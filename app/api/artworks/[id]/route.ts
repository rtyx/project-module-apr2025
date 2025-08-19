import { NextRequest, NextResponse } from 'next/server';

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

    // TODO: Replace with Zetcom API call
    // For now, return error until Zetcom integration is implemented
    return NextResponse.json(
      { error: 'Zetcom API integration not yet implemented' },
      { status: 501 }
    );
  } catch (error) {
    console.error('Error fetching artwork:', error);
    return NextResponse.json(
      { error: 'Failed to fetch artwork' },
      { status: 500 }
    );
  }
} 