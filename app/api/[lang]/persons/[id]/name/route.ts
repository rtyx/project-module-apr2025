import { apiLogger } from '@/app/lib/logger';
import { getCollection } from '@/ingest/mongodb/config';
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

    // Find the person by ID and only return the name fields
    const personData = await collection.findOne(
      { Id: parseInt(id) },
      {
        projection: {
          Id: 1,
          PerPersonTxt_de: 1,
          PerPersonTxt_en: 1,
          PerFirstNameTxt: 1,
          PerLastNameTxt: 1,
          PerDateTxt_de: 1,
          PerDateTxt_en: 1,
        },
      }
    );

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

    // Build display name similar to the search endpoint
    let displayName = '';

    if (personData.PerFirstNameTxt && personData.PerLastNameTxt) {
      displayName =
        `${personData.PerFirstNameTxt} ${personData.PerLastNameTxt}`.trim();
    } else {
      // Use localized person text
      const personText =
        lang === 'en' ? personData.PerPersonTxt_en : personData.PerPersonTxt_de;
      displayName = personText || '';
    }

    // Add birth/death dates if available
    if (personData.PerDateTxt_de || personData.PerDateTxt_en) {
      const dateText =
        personData.PerDateTxt_de || personData.PerDateTxt_en || '';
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
        id: personData.Id,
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
