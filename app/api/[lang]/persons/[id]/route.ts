import { apiLogger } from '@/app/lib/logger';
import { PersonRepository } from '@/app/lib/repositories/person-repository';
import { Lang } from '@/rag/types';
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

    // Use the person repository to fetch and transform person data
    const personRepository = new PersonRepository();
    const result = await personRepository.findById({
      id: parseInt(id),
      lang: lang as Lang,
    });

    if (!result.found) {
      return NextResponse.json(
        {
          success: false,
          error: 'Person not found',
          message: `Person with ID ${id} does not exist in the database`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.person,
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
