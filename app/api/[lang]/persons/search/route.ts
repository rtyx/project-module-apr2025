import { apiLogger } from '@/app/lib/logger';
import { getCollection } from '@/ingest/mongodb/config';
import { RawPersonData } from '@/ingest/mongodb/types/person';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const q = searchParams.get('q') || '';
    const limit = parseInt(searchParams.get('limit') || '20');

    const collection = await getCollection<RawPersonData>('persons');

    // Build MongoDB query
    let query: any = {};

    if (q && q.trim()) {
      // Search in multiple fields for better results
      query.$or = [
        { PerPersonTxt_de: { $regex: q, $options: 'i' } },
        { PerPersonTxt_en: { $regex: q, $options: 'i' } },
        { PerFirstNameTxt: { $regex: q, $options: 'i' } },
        { PerLastNameTxt: { $regex: q, $options: 'i' } },
        { PerPersonSortTxt: { $regex: q, $options: 'i' } },
      ];
    }

    // Fetch persons with pagination - only return essential fields for autocomplete
    const persons = await collection
      .find(query, {
        projection: {
          _id: 0,
          Id: 1,
          PerPersonTxt_de: 1,
          PerPersonTxt_en: 1,
          PerFirstNameTxt: 1,
          PerLastNameTxt: 1,
          PerPersonSortTxt: 1,
          PerBirthYearTxt: 1,
          PerDeathYearTxt: 1,
          PerDateTxt_de: 1,
          PerDateTxt_en: 1,
        },
      })
      .sort({ PerPersonSortTxt: 1 }) // Sort by sort name
      .limit(limit)
      .toArray();

    // Transform MongoDB persons to lightweight format for autocomplete
    const transformedPersons = persons.map(person => {
      // Create display name
      let displayName = '';
      if (person.PerFirstNameTxt && person.PerLastNameTxt) {
        displayName =
          `${person.PerFirstNameTxt} ${person.PerLastNameTxt}`.trim();
      } else if (person.PerPersonTxt_de) {
        displayName = person.PerPersonTxt_de;
      } else if (person.PerPersonTxt_en) {
        displayName = person.PerPersonTxt_en;
      } else {
        displayName = person.PerPersonSortTxt || '';
      }

      // Add birth/death dates if available
      // Extract just the years from the date text, removing places
      if (person.PerDateTxt_de || person.PerDateTxt_en) {
        const dateText = person.PerDateTxt_de || person.PerDateTxt_en || '';
        if (dateText.trim()) {
          // Extract years from date text like "1881 Malaga – 1973 Mougins" -> "1881-1973"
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

      return {
        id: person.Id || 0,
        name: displayName,
        first: person.PerFirstNameTxt || '',
        last: person.PerLastNameTxt || '',
        birthDate: person.PerBirthYearTxt?.toString() || null,
        deathDate: person.PerDeathYearTxt?.toString() || null,
        sortName: person.PerPersonSortTxt || displayName,
      };
    });

    return NextResponse.json({
      data: transformedPersons,
    });
  } catch (error) {
    apiLogger.error({ error }, 'Error searching persons for autocomplete');
    return NextResponse.json(
      { error: 'Failed to search persons' },
      { status: 500 }
    );
  }
}
