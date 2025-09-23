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

    // Use the person repository to fetch person data
    const personRepository = new PersonRepository();
    const result = await personRepository.findById({
      id: parseInt(id),
      lang: lang as Lang,
    });

    if (!result.found || !result.person) {
      return NextResponse.json(
        {
          success: false,
          error: 'Person not found',
          message: `Person with ID ${id} does not exist in the database`,
        },
        { status: 404 }
      );
    }

    // Build display name from the transformed person data
    let displayName = '';

    if (result.person.firstName && result.person.lastName) {
      displayName =
        `${result.person.firstName} ${result.person.lastName}`.trim();
    } else {
      displayName = result.person.name || '';
    }

    // Add birth/death dates if available
    if (result.person.dates) {
      const dateText = result.person.dates;
      if (dateText.trim()) {
        // Extract just the years from the date text, removing places
        const yearMatch = dateText.match(/(\d{4})[^–]*–[^(\d{4})]*(\d{4})/);
        if (yearMatch) {
          // Full date range with birth and death years
          displayName += ` (${yearMatch[1]}-${yearMatch[2]})`;
        } else {
          // Try to match just birth year with asterisk (living artist)
          const birthYearMatch = dateText.match(/\*(\d{4})/);
          if (birthYearMatch) {
            displayName += ` (${birthYearMatch[1]})`;
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        id: result.person.id,
        name: displayName,
      },
    });
  } catch (error) {
    apiLogger.error(
      { error, personId: id },
      'Error fetching person name from MongoDB'
    );

    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        message: 'Failed to fetch person name',
      },
      { status: 500 }
    );
  }
}
