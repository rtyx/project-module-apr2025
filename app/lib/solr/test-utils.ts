/**
 * Test utilities for Solr-related functionality
 *
 * This module provides common test helpers, mock data, and utilities
 * for testing Solr integration across the application.
 */

import type { Person } from '../../types/person';
import type { SolrPersonSearchResponse } from './types';

/**
 * Creates a complete mock Person object with all required fields
 */
export function createMockPerson(overrides: Partial<Person> = {}): Person {
  return {
    id: 12345,
    name: 'Pablo Picasso',
    nameSort: 'Pablo Picasso',
    dates: '1881-1973',
    birthYear: 1881,
    lastModified: '2023-01-01T00:00:00.000Z',
    gndLink: undefined,
    externalUrls: [],
    artworksRef: {
      module: 'Object',
      totalSizeLnu: 2,
      items: [
        { referencedId: 1, dateYear: '', onView: false, title: '', thumbnails: [] },
        { referencedId: 2, dateYear: '', onView: false, title: '', thumbnails: [] },
      ],
    },
    personsRef: {
      module: 'Person',
      totalSizeLnu: 0,
      items: [],
    },
    ...overrides,
  };
}

/**
 * Creates a complete mock SolrPersonSearchResponse with all required fields
 */
export function createMockSolrPersonSearchResponse(
  persons: Person[] = [],
  total: number = persons.length,
  overrides: Partial<SolrPersonSearchResponse> = {}
): SolrPersonSearchResponse {
  return {
    persons,
    total,
    start: 0,
    pageSize: 20,
    facets: {
      birthYears: [],
      deathYears: [],
    },
    ...overrides,
  };
}

/**
 * Creates a mock SolrPersonSearchResponse with a single person
 */
export function createSinglePersonResponse(
  personOverrides: Partial<Person> = {},
  total: number = 1
): SolrPersonSearchResponse {
  const person = createMockPerson(personOverrides);
  return createMockSolrPersonSearchResponse([person], total);
}

/**
 * Creates a mock SolrPersonSearchResponse with multiple persons
 */
export function createMultiplePersonsResponse(
  persons: Partial<Person>[],
  total?: number
): SolrPersonSearchResponse {
  const mockPersons = persons.map(personOverrides => createMockPerson(personOverrides));
  return createMockSolrPersonSearchResponse(mockPersons, total);
}

/**
 * Creates an empty SolrPersonSearchResponse
 */
export function createEmptyPersonResponse(): SolrPersonSearchResponse {
  return createMockSolrPersonSearchResponse([], 0);
}

/**
 * Common test scenarios for person data
 */
export const PersonTestScenarios = {
  /**
   * Person without objects
   */
  personWithoutObjects: (): Partial<Person> => ({
    artworksRef: {
      module: 'Object',
      totalSizeLnu: 0,
      items: [],
    },
  }),

  /**
   * Person without name
   */
  personWithoutName: (): Partial<Person> => ({
    name: '',
    nameSort: '',
  }),

  /**
   * Person without dates
   */
  personWithoutDates: (): Partial<Person> => ({
    dates: '',
    birthYear: undefined,
  }),

  /**
   * Person with invalid ID
   */
  personWithInvalidId: (): Partial<Person> => ({
    id: 0,
  }),

  /**
   * Person with undefined objects array
   */
  personWithUndefinedObjects: (): Partial<Person> => ({
    artworksRef: {
      module: 'Object',
      totalSizeLnu: 0,
      items: [],
    },
  }),

  /**
   * Claude Monet person
   */
  claudeMonet: (): Partial<Person> => ({
    id: 67890,
    name: 'Claude Monet',
    nameSort: 'Claude Monet',
    dates: '1840-1926',
    birthYear: 1840,
    artworksRef: {
      module: 'Object',
      totalSizeLnu: 1,
      items: [{ referencedId: 3, dateYear: '', onView: false, title: '', thumbnails: [] }],
    },
  }),
};

/**
 * Common mock data for testing
 */
export const MockPersonData = {
  pabloPicasso: createMockPerson(),
  claudeMonet: createMockPerson(PersonTestScenarios.claudeMonet()),
  personWithoutObjects: createMockPerson(PersonTestScenarios.personWithoutObjects()),
  personWithoutName: createMockPerson(PersonTestScenarios.personWithoutName()),
  personWithoutDates: createMockPerson(PersonTestScenarios.personWithoutDates()),
  personWithInvalidId: createMockPerson(PersonTestScenarios.personWithInvalidId()),
  personWithUndefinedObjects: createMockPerson(PersonTestScenarios.personWithUndefinedObjects()),
};

/**
 * Common response expectations for API testing
 */
export const ExpectedPersonData = {
  pabloPicasso: {
    id: 12345,
    name: 'Pablo Picasso',
    dates: '1881-1973',
    birthYear: 1881,
    nameSort: 'Pablo Picasso',
    lastModified: '2023-01-01T00:00:00.000Z',
    artworksRef: {
      module: 'Object',
      totalSizeLnu: 2,
      items: [
        {
          referencedId: 1,
          dateYear: '',
          onView: false,
          title: '',
          thumbnails: [],
        },
        {
          referencedId: 2,
          dateYear: '',
          onView: false,
          title: '',
          thumbnails: [],
        },
      ],
    },
    externalUrls: [],
    personsRef: {
      module: 'Person',
      totalSizeLnu: 0,
      items: [],
    },
  },
  claudeMonet: {
    id: 67890,
    name: 'Claude Monet',
    dates: '1840-1926',
    birthYear: 1840,
    nameSort: 'Claude Monet',
    lastModified: '2023-01-01T00:00:00.000Z',
    artworksRef: {
      module: 'Object',
      totalSizeLnu: 1,
      items: [
        {
          referencedId: 3,
          dateYear: '',
          onView: false,
          title: '',
          thumbnails: [],
        },
      ],
    },
    externalUrls: [],
    personsRef: {
      module: 'Person',
      totalSizeLnu: 0,
      items: [],
    },
  },
};
