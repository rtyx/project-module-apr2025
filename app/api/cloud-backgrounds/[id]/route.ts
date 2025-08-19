import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json(
        { error: 'Artwork ID is required' },
        { status: 400 }
      );
    }

    // TODO: Replace with Zetcom API call
    // For now, return error until Zetcom integration is implemented
    return NextResponse.json(
      { error: 'Zetcom API integration not yet implemented' },
      { status: 501 }
    );
  } catch (error) {
    console.error('Error fetching cloud background:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cloud background URL' },
      { status: 500 }
    );
  }
}
