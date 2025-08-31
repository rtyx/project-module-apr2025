import { apiLogger } from '@/app/lib/logger';
import { Lang } from '@/app/lib/rag/types';
import { transformPerson } from '@/app/lib/transforms/person-transform';
import type { RawPersonData } from '@/app/types/person';
import { getCollection } from '@/mongodb/config';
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
        { error: 'Person ID is required' },
        { status: 400 }
      );
    }

    // Fetch person data from MongoDB
    const collection = await getCollection('persons');

    // Find the person by ID
    const personData = (await collection.findOne({
      Id: parseInt(id),
    })) as any; // TODO: type as RawPersonDoc when person-transform is created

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
    const data = transformPerson(personData as RawPersonData, lang as Lang);

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    apiLogger.error(
      { error, personId: id },
      'Error fetching person from MongoDB'
    );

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
