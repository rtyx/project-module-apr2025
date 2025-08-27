import { toArtwork } from '@/app/lib/object-transform';
import type { Obj } from '@/app/lib/types';
import { getCollection } from '@/mongodb/config';
import { NextRequest, NextResponse } from 'next/server';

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

    // Fetch artwork data from MongoDB
    const collection = await getCollection('artworks');

    // Find the artwork by ID
    const objData = (await collection.findOne({
      Id: parseInt(id),
    })) as Obj | null;

    if (!objData) {
      return NextResponse.json(
        {
          success: false,
          error: 'Artwork not found',
          message: `Artwork with ID ${id} does not exist in the database`,
        },
        { status: 404 }
      );
    }

    // Transform the data using the clean models system
    const cleanArtwork = toArtwork(objData, 'de'); // Default to German

    return NextResponse.json({
      success: true,
      data: cleanArtwork,
    });
  } catch (error) {
    console.error('Error fetching artwork from MongoDB:', error);

    // Handle specific error cases
    if (error instanceof Error) {
      if (error.message.includes('MongoDB')) {
        return NextResponse.json(
          {
            success: false,
            error: 'Database connection failed',
            message: 'Unable to connect to the database',
          },
          { status: 503 }
        );
      }
    }

    // Generic error response
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        message: 'Failed to fetch artwork data',
      },
      { status: 500 }
    );
  }
}
