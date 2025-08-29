import { transformArtwork } from '@/app/lib/transforms/artwork-transform';
import type { Obj } from '@/app/lib/types';
import { getCollection } from '@/mongodb/config';
import { NextRequest, NextResponse } from 'next/server';
import { apiLogger } from '@/app/lib/logger';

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
    const rawData = (await collection.findOne({
      Id: parseInt(id),
    })) as Obj | null;

    if (!rawData) {
      return NextResponse.json(
        {
          success: false,
          error: 'Artwork not found',
          message: `Artwork with ID ${id} does not exist in the database`,
        },
        { status: 404 }
      );
    }

    try {
      // Extract preferred language from request headers or default to 'de'
      const acceptLanguage = request.headers.get('accept-language');
      const preferredLang = acceptLanguage?.toLowerCase().includes('en') ? 'en' : 'de';
      
      // Convert MongoDB ObjectId to expected format for transformation
      const objData = {
        ...rawData,
        _id: rawData._id ? { $oid: rawData._id.toString() } : undefined
      } as any; // Cast to any to handle type compatibility between MongoDB and RawArtworkData
      
      // Transform the data using the artwork transformation system
      const cleanArtwork = transformArtwork(objData, preferredLang);

      return NextResponse.json({
        success: true,
        data: cleanArtwork
      });
      
    } catch (transformError) {
      apiLogger.error({ error: transformError, artworkId: id }, 'Error transforming artwork data');
      
      return NextResponse.json(
        {
          success: false,
          error: 'Data transformation failed',
          message: transformError instanceof Error 
            ? transformError.message 
            : 'Unknown transformation error',
          artworkId: id
        },
        { status: 500 }
      );
    }

  } catch (error) {
    apiLogger.error({ error, artworkId: id }, 'Error fetching artwork from MongoDB');

    // Handle specific error cases
    if (error instanceof Error) {
      if (error.message.includes('connection')) {
        return NextResponse.json(
          {
            success: false,
            error: 'Database connection error',
            message: 'Unable to connect to the database. Please try again later.',
          },
          { status: 503 }
        );
      }

      if (error.message.includes('timeout')) {
        return NextResponse.json(
          {
            success: false,
            error: 'Database timeout',
            message: 'Database query timed out. Please try again.',
          },
          { status: 408 }
        );
      }
    }

    // Generic server error
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        message: 'An unexpected error occurred while fetching the artwork.',
      },
      { status: 500 }
    );
  }
}