import { apiLogger } from '@/app/lib/logger';
import { PersonRepository } from '@/app/lib/repositories/person-repository';
import { Lang } from '@/rag/types';
import { NextRequest, NextResponse } from 'next/server';

function buildBaseDisplayName(person: any): string {
  if (person.firstName && person.lastName) {
    return `${person.firstName} ${person.lastName}`.trim();
  }
  return person.name || '';
}

function addDateSuffix(displayName: string, dates: string): string {
  if (!dates?.trim()) return displayName;

  const yearMatch = dates.match(/(\d{4})[^–]*–[^(\d{4})]*(\d{4})/);
  if (yearMatch) {
    return `${displayName} (${yearMatch[1]}-${yearMatch[2]})`;
  }

  const birthYearMatch = dates.match(/\*(\d{4})/);
  if (birthYearMatch) {
    return `${displayName} (${birthYearMatch[1]})`;
  }

  return displayName;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; lang: string }> }
) {
  const { id, lang } = await params;

  try {
    if (!id) {
      return NextResponse.json({ error: 'Person ID is required' }, { status: 400 });
    }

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

    const baseName = buildBaseDisplayName(result.person);
    const displayName = addDateSuffix(baseName, result.person.dates);

    return NextResponse.json({
      success: true,
      data: {
        id: result.person.id,
        name: displayName,
      },
    });
  } catch (error) {
    apiLogger.error({ error, personId: id }, 'Error fetching person name from MongoDB');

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
