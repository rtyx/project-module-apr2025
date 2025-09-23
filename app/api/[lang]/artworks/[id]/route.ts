import { apiLogger } from '@/app/lib/logger';
import { Lang } from '@/rag/types';
import { ArtworkRepository } from '@/app/lib/repositories/artwork-repository';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; lang: string }> }
) {
  const { id, lang } = await params;

  try {
    // Validate the ID parameter
    if (!id) {
      return NextResponse.json(
        { error: 'Artwork ID is required' },
        { status: 400 }
      );
    }

    // Parse the ID to number
    const artworkId = parseInt(id);
    if (isNaN(artworkId)) {
      return NextResponse.json(
        { error: 'Invalid artwork ID format' },
        { status: 400 }
      );
    }

    // Use the artwork repository to find the artwork
    const repository = new ArtworkRepository();
    const result = await repository.findById({
      id: artworkId,
      lang: lang as Lang,
    });

    if (!result.found) {
      return NextResponse.json(
        {
          success: false,
          error: 'Artwork not found',
          message: `Artwork with ID ${id} does not exist in the database`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.artwork,
    });
  } catch (error) {
    apiLogger.error(
      { error, artworkId: id },
      'Error fetching artwork from repository'
    );

    // Handle specific error cases
    if (error instanceof Error) {
      if (error.message.includes('connection')) {
        return NextResponse.json(
          {
            success: false,
            error: 'Database connection error',
            message:
              'Unable to connect to the database. Please try again later.',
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
