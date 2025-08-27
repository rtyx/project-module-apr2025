import { toPersonExpanded } from '@/app/lib/person-transform';
import type { RawPersonDoc } from '@/app/lib/types';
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
        { error: 'Person ID is required' },
        { status: 400 }
      );
    }

    // Fetch person data from MongoDB
    const collection = await getCollection('persons');

    // Find the person by ID
    const personData = (await collection.findOne({
      Id: parseInt(id),
    })) as RawPersonDoc | null;

    if (!personData) {
      return NextResponse.json(
        {
          success: false,
          error: 'Person not found',
          message: `Person with ID ${id} does not exist in the database`,
        },
        { status: 404 }
      );
    }

    // Transform the data using the clean models system
    const cleanPerson = toPersonExpanded(personData);

    return NextResponse.json({
      success: true,
      data: cleanPerson,
    });
  } catch (error) {
    console.error('Error fetching person from MongoDB:', error);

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
        message: 'Failed to fetch person data',
      },
      { status: 500 }
    );
  }
}
