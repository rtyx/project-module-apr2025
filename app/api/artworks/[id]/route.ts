import { NextRequest, NextResponse } from 'next/server';
import { zetcomClient } from '@/app/lib/zetcom/client';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  try {
    // Validate the ID parameter
    if (!id) {
      return NextResponse.json(
        { error: 'Artwork ID is required' },
        { status: 400 }
      );
    }

    // Check if imgSize parameter is provided (for future image handling)
    const { searchParams } = new URL(request.url);
    const imgSize = searchParams.get('imgSize');

    // Fetch artwork data from Zetcom API
    const artworkData = await zetcomClient.getArtworkByIdAsJSON(id);
    
    return NextResponse.json({
      success: true,
      data: artworkData,
    });
    
  } catch (error) {
    console.error('Error fetching artwork from Zetcom:', error);
    
    // Handle specific error cases
    if (error instanceof Error) {
      if (error.message.includes('404')) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Artwork not found',
            message: `Artwork with ID ${id} does not exist in Zetcom`
          },
          { status: 404 }
        );
      }
      
      if (error.message.includes('403')) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Authentication failed',
            message: 'Unable to authenticate with Zetcom API'
          },
          { status: 403 }
        );
      }
    }
    
    // Generic error response
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        message: 'Failed to fetch artwork data'
      },
      { status: 500 }
    );
  }
} 