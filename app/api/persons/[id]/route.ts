import { NextRequest, NextResponse } from 'next/server';
import { solrClient } from '@/app/lib/solr';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  try {
    // Validate the ID parameter
    if (!id) {
      return NextResponse.json(
        { error: 'Person ID is required' },
        { status: 400 }
      );
    }

    // Fetch person data from Solr
    const artistData = await solrClient.getArtistById(id);
    
    if (!artistData) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Person not found',
          message: `Person with ID ${id} does not exist in the collection`
        },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: artistData,
    });
    
  } catch (error) {
    console.error('Error fetching person from Solr:', error);
    
    // Generic error response
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        message: 'Failed to fetch person data'
      },
      { status: 500 }
    );
  }
} 