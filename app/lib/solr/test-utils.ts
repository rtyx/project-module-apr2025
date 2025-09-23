/**
 * Test utilities for Solr-related functionality
 *
 * This module provides common test helpers, mock data, and utilities
 * for testing Solr integration across the application.
 */

import type { SolrPerson, SolrPersonSearchResponse } from './types';

/**
 * Creates a complete mock SolrPerson object with all required fields
 */
export function createMockSolrPerson(
  overrides: Partial<SolrPerson> = {}
): SolrPerson {
  return {
    id: '12345',
    oid: '12345',
    name: 'Pablo Picasso',
    nameDe: 'Pablo Picasso',
    nameEn: 'Pablo Picasso',
    date: '1881-1973',
    birthYear: 1881,
    deathYear: 1973,
    objects: [1, 2],
    modified: new Date('2023-01-01T00:00:00Z'),
    score: 0.95,
    lang: ['en', 'de'],
    ...overrides,
  };
}

/**
 * Creates a complete mock SolrPersonSearchResponse with all required fields
 */
export function createMockSolrPersonSearchResponse(
  persons: SolrPerson[] = [],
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
  personOverrides: Partial<SolrPerson> = {},
  total: number = 1
): SolrPersonSearchResponse {
  const person = createMockSolrPerson(personOverrides);
  return createMockSolrPersonSearchResponse([person], total);
}

/**
 * Creates a mock SolrPersonSearchResponse with multiple persons
 */
export function createMultiplePersonsResponse(
  persons: Partial<SolrPerson>[],
  total?: number
): SolrPersonSearchResponse {
  const mockPersons = persons.map(personOverrides =>
    createMockSolrPerson(personOverrides)
  );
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
  personWithoutObjects: (): Partial<SolrPerson> => ({
    objects: [],
  }),

  /**
   * Person without name
   */
  personWithoutName: (): Partial<SolrPerson> => ({
    name: null,
  }),

  /**
   * Person without dates
   */
  personWithoutDates: (): Partial<SolrPerson> => ({
    date: null,
    birthYear: null,
  }),

  /**
   * Person with invalid ID
   */
  personWithInvalidId: (): Partial<SolrPerson> => ({
    oid: 'invalid-id',
  }),

  /**
   * Person with undefined objects array
   */
  personWithUndefinedObjects: (): Partial<SolrPerson> => ({
    objects: undefined,
  }),

  /**
   * Claude Monet person
   */
  claudeMonet: (): Partial<SolrPerson> => ({
    oid: '67890',
    name: 'Claude Monet',
    date: '1840-1926',
    birthYear: 1840,
    objects: [3],
  }),
};

/**
 * Common mock data for testing
 */
export const MockPersonData = {
  pabloPicasso: createMockSolrPerson(),
  claudeMonet: createMockSolrPerson(PersonTestScenarios.claudeMonet()),
  personWithoutObjects: createMockSolrPerson(
    PersonTestScenarios.personWithoutObjects()
  ),
  personWithoutName: createMockSolrPerson(
    PersonTestScenarios.personWithoutName()
  ),
  personWithoutDates: createMockSolrPerson(
    PersonTestScenarios.personWithoutDates()
  ),
  personWithInvalidId: createMockSolrPerson(
    PersonTestScenarios.personWithInvalidId()
  ),
  personWithUndefinedObjects: createMockSolrPerson(
    PersonTestScenarios.personWithUndefinedObjects()
  ),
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
    artworksRef: {
      module: 'Object',
      totalSizeLnu: 2,
      items: [],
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
    artworksRef: {
      module: 'Object',
      totalSizeLnu: 1,
      items: [],
    },
    externalUrls: [],
    personsRef: {
      module: 'Person',
      totalSizeLnu: 0,
      items: [],
    },
  },
};
