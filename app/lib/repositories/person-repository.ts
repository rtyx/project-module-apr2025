/**
 * Person Repository
 *
 * Handles MongoDB operations for person entities including retrieval and mapping.
 * This repository abstracts the data access layer for persons, providing clean
 * methods for finding persons by ID and transforming raw data into domain models.
 */

import { apiLogger } from '@/app/lib/logger';
import { transformPerson } from '@/app/lib/mappers/person-mapper';
import type { Person } from '@/app/types/person';
import { getCollection } from '@/ingest/mongodb/config';
import { RawPersonData } from '@/ingest/mongodb/types/person';
import { Lang } from '@/rag/types';

export interface PersonRepositoryOptions {
  /** Language for localized field transformation */
  lang: Lang;
}

export interface PersonFindByIdOptions extends PersonRepositoryOptions {
  /** The person ID to find */
  id: number;
}

export interface PersonFindByIdsOptions extends PersonRepositoryOptions {
  /** Array of person IDs to find */
  ids: number[];
}

export interface PersonFindResult {
  /** The transformed person or null if not found */
  person: Person | null;
  /** Whether the person was found */
  found: boolean;
}

export interface PersonFindByIdsResult {
  /** Array of transformed persons */
  persons: Person[];
  /** Total number of persons found */
  total: number;
}

/**
 * Repository for managing person data operations
 */
export class PersonRepository {
  private collectionName = 'persons';

  /**
   * Find a single person by ID
   * @param options - Find options including ID and language
   * @returns Promise with person result
   */
  async findById(options: PersonFindByIdOptions): Promise<PersonFindResult> {
    const { id, lang } = options;

    try {
      const collection = await getCollection(this.collectionName);

      const rawPerson = (await collection.findOne({
        Id: id,
      })) as unknown as RawPersonData | null;

      if (!rawPerson) {
        return {
          person: null,
          found: false,
        };
      }

      const person = this.transformPerson(rawPerson, lang);

      return {
        person,
        found: true,
      };
    } catch (error) {
      apiLogger.error(
        {
          error: error instanceof Error ? error.message : 'Unknown error',
          personId: id,
          stack: error instanceof Error ? error.stack : undefined,
        },
        'Error finding person by ID in repository'
      );
      throw error;
    }
  }

  /**
   * Find multiple persons by IDs
   * @param options - Find options including IDs and language
   * @returns Promise with persons result
   */
  async findByIds(
    options: PersonFindByIdsOptions
  ): Promise<PersonFindByIdsResult> {
    const { ids, lang } = options;

    if (ids.length === 0) {
      return {
        persons: [],
        total: 0,
      };
    }

    try {
      const collection = await getCollection(this.collectionName);

      const rawPersons = (await collection
        .find({ Id: { $in: ids } })
        .toArray()) as unknown as RawPersonData[];

      const persons = rawPersons
        .map((rawPerson): Person | null => {
          try {
            return this.transformPerson(rawPerson, lang);
          } catch (transformError) {
            apiLogger.warn(
              {
                error:
                  transformError instanceof Error
                    ? transformError.message
                    : 'Unknown error',
                personId: rawPerson.Id,
              },
              `Failed to transform person ${rawPerson.Id} in repository`
            );
            return null;
          }
        })
        .filter((person): person is Person => person !== null);

      return {
        persons,
        total: persons.length,
      };
    } catch (error) {
      apiLogger.error(
        {
          error: error instanceof Error ? error.message : 'Unknown error',
          personIds: ids,
          stack: error instanceof Error ? error.stack : undefined,
        },
        'Error finding persons by IDs in repository'
      );
      throw error;
    }
  }

  /**
   * Transform raw person data using the existing transformation system
   * @param rawPerson - Raw person data from MongoDB
   * @param lang - Target language for transformation
   * @returns Transformed person
   */
  private transformPerson(rawPerson: RawPersonData, lang: Lang): Person {
    try {
      // Transform the data using the person transformation system
      return transformPerson(rawPerson, lang);
    } catch (error) {
      apiLogger.error(
        {
          error: error instanceof Error ? error.message : 'Unknown error',
          personId: rawPerson.Id,
        },
        'Error transforming person in repository'
      );
      throw error;
    }
  }
}
