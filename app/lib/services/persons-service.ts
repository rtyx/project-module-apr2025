/**
 * Persons Service
 *
 * Comprehensive business logic for person-related operations including individual
 * person lookup, name formatting, and search functionality. Provides efficient
 * text search across multiple person name fields with proper caching and result
 * transformation.
 */

import { apiLogger } from '@/app/lib/logger';
import { PersonFindResult, PersonRepository } from '@/app/lib/repositories/person-repository';
import { getCollection } from '@/ingest/mongodb/config';
import { RawPersonData } from '@/ingest/mongodb/types/person';
import { Lang } from '@/rag/types';
import { unstable_cache } from 'next/cache';

export interface PersonSearchResult {
  id: number;
  name: string;
  first: string;
  last: string;
  birthDate: string | null;
  deathDate: string | null;
  sortName: string;
}

export interface PersonNameResult {
  id: number;
  name: string;
}

/**
 * Comprehensive service for person-related operations
 */
export class PersonsService {
  private readonly personsCollectionName = 'persons';

  constructor(private readonly personRepository: PersonRepository) {}

  /**
   * Get person by ID with proper error handling
   */
  async getPersonById(id: number, lang: Lang): Promise<PersonFindResult> {
    try {
      return await this.personRepository.findById({ id, lang });
    } catch (error) {
      apiLogger.error({ error, personId: id }, 'Error fetching person from repository');
      throw error;
    }
  }

  /**
   * Get a formatted person name by ID
   */
  async getPersonName(id: number, lang: Lang): Promise<PersonNameResult> {
    const result = await this.getPersonById(id, lang);

    if (!result.found || !result.person) {
      throw new Error(`Person with ID ${id} does not exist in the database`);
    }

    const baseName = this.buildBaseDisplayName(result.person);
    const displayName = this.addDateSuffix(baseName, result.person.dates);

    return {
      id: result.person.id,
      name: displayName,
    };
  }

  /**
   * Search persons for autocomplete functionality
   * Results are cached for improved performance using Next.js unstable_cache
   */
  async searchPersons(query: string, limit: number = 20): Promise<PersonSearchResult[]> {
    const queryKey = Buffer.from(query.toLowerCase().trim()).toString('base64');

    // Create a cached function for this specific search
    const getCachedPersonsSearch = unstable_cache(
      () => this.fetchPersonsFromDatabase(query, limit),
      [`persons-search-${queryKey}-${limit}`],
      {
        tags: ['persons'],
        revalidate: 1800, // 30 minutes
      }
    );

    return getCachedPersonsSearch();
  }

  /**
   * Internal method to fetch persons from a database
   */
  private async fetchPersonsFromDatabase(
    query: string,
    limit: number
  ): Promise<PersonSearchResult[]> {
    try {
      const collection = await getCollection<RawPersonData>(this.personsCollectionName);

      // Build MongoDB query
      let mongoQuery: any = {};

      if (query?.trim()) {
        // Search in multiple fields for better results
        mongoQuery.$or = [
          { PerPersonTxt_de: { $regex: query, $options: 'i' } },
          { PerPersonTxt_en: { $regex: query, $options: 'i' } },
          { PerFirstNameTxt: { $regex: query, $options: 'i' } },
          { PerLastNameTxt: { $regex: query, $options: 'i' } },
          { PerPersonSortTxt: { $regex: query, $options: 'i' } },
        ];
      }

      // Fetch persons with pagination - only return essential fields for autocomplete
      const persons = await collection
        .find(mongoQuery, {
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
        .limit(Math.min(limit, 100)) // Cap at 100 results
        .toArray();

      // Transform MongoDB persons to lightweight format for autocomplete
      return persons.map(person => this.transformPersonForAutocomplete(person));
    } catch (error) {
      apiLogger.error({ error, query, limit }, 'Error in PersonsService.searchPersons');
      throw new Error('Failed to search persons');
    }
  }

  /**
   * Transform MongoDB person document to autocomplete format
   */
  private transformPersonForAutocomplete(person: RawPersonData): PersonSearchResult {
    const displayName = this.buildDisplayName(person);
    const dateSuffix = this.extractDateSuffix(person);

    return {
      id: person.Id || 0,
      name: displayName + dateSuffix,
      first: person.PerFirstNameTxt || '',
      last: person.PerLastNameTxt || '',
      birthDate: person.PerBirthYearTxt?.toString() || null,
      deathDate: person.PerDeathYearTxt?.toString() || null,
      sortName: person.PerPersonSortTxt || displayName,
    };
  }

  /**
   * Build display name from person data
   */
  private buildDisplayName(person: RawPersonData): string {
    if (person.PerFirstNameTxt && person.PerLastNameTxt) {
      return `${person.PerFirstNameTxt} ${person.PerLastNameTxt}`.trim();
    }
    if (person.PerPersonTxt_de) {
      return person.PerPersonTxt_de;
    }
    if (person.PerPersonTxt_en) {
      return person.PerPersonTxt_en;
    }
    return person.PerPersonSortTxt || '';
  }

  /**
   * Build base display name from transformed person data
   */
  private buildBaseDisplayName(person: any): string {
    if (person.firstName && person.lastName) {
      return `${person.firstName} ${person.lastName}`.trim();
    }
    return person.name || '';
  }

  /**
   * Extract date suffix from person date text
   */
  private extractDateSuffix(person: RawPersonData): string {
    const dateText = person.PerDateTxt_de || person.PerDateTxt_en;
    if (!dateText?.trim()) {
      return '';
    }

    // Extract years from date text like "1881 Malaga – 1973 Mougins" -> "1881-1973"
    const yearRegex = /(\d{4})[^–]*–[^\d]*(\d{4})/;
    const yearMatch = yearRegex.exec(dateText);
    if (yearMatch) {
      return ` (${yearMatch[1]}-${yearMatch[2]})`;
    }

    // Try to match just birth year with asterisk (living artist)
    const birthYearRegex = /\*(\d{4})/;
    const birthYearMatch = birthYearRegex.exec(dateText);
    if (birthYearMatch) {
      return ` (${birthYearMatch[1]})`;
    }

    return '';
  }

  /**
   * Add date suffix to display name
   */
  private addDateSuffix(displayName: string, dates: string): string {
    if (!dates?.trim()) return displayName;

    const yearRegex = /(\d{4})[^–]*–[^\d]*(\d{4})/;
    const yearMatch = yearRegex.exec(dates);
    if (yearMatch) {
      return `${displayName} (${yearMatch[1]}-${yearMatch[2]})`;
    }

    const birthYearRegex = /\*(\d{4})/;
    const birthYearMatch = birthYearRegex.exec(dates);
    if (birthYearMatch) {
      return `${displayName} (${birthYearMatch[1]})`;
    }

    return displayName;
  }
}
