/**
 * Mock Helper Utilities
 *
 * Provides utilities for creating properly typed mock objects
 * that satisfy TypeScript interfaces used in tests.
 */

/* eslint-env jest */
import type { ArtworkRepository } from '@/app/lib/repositories/artwork-repository';
import type { PersonRepository } from '@/app/lib/repositories/person-repository';
import type { SolrArtwork } from '@/app/lib/solr/types';
import type { Artwork } from '@/app/types/artwork';
import type { Person } from '@/app/types/person';
import { jest } from '@jest/globals';

/**
 * Create a properly typed mock ArtworkRepository
 */
export function createMockArtworkRepository(): jest.Mocked<ArtworkRepository> {
  return {
    findById: jest.fn(),
    findByIds: jest.fn(),
    transformArtwork: jest.fn(),
  } as unknown as jest.Mocked<ArtworkRepository>;
}

/**
 * Create a properly typed mock PersonRepository
 */
export function createMockPersonRepository(): jest.Mocked<PersonRepository> {
  return {
    findById: jest.fn(),
    findByIds: jest.fn(),
    transformPerson: jest.fn(),
  } as unknown as jest.Mocked<PersonRepository>;
}

/**
 * Create a mock Artwork object with all required properties
 */
export function createMockArtwork(overrides: Partial<Artwork> = {}): Artwork {
  return {
    id: 123,
    onView: true,
    imageUrl: 'https://example.com/image.jpg',
    movements: ['Impressionism'],
    personsDisplay: 'Test Artist',
    title: 'Test Artwork',
    titleFurther: 'Test Title Further',
    titleDate: '1920',
    date: '1920',
    dateSort: '1920',
    personSort: 'Test Artist',
    briefDescription: 'A test artwork',
    briefDescriptionSource: 'Test source',
    materialTechnique: 'Oil on canvas',
    dimensions: '100 x 80 cm',
    creditline: 'Test creditline',
    inscription: 'Test inscription',
    inscriptionsMarks: 'Test marks',
    editionNumber: null,
    edition: null,
    objectNumber: '123',
    acquisitionYear: '1920',
    literature: 'Test literature',
    currentLocationLabel: 'Test location',
    currentLocation: {
      location: 'Test location',
      text: 'Test location text',
    },
    recentAcquisition: false,
    personListLabel: 'Test Artist',
    personList: 'Test Artist',
    personMasonry: 'Test Artist',
    multiplePersons: false,
    duration: null,
    objectWorksCount: '1',
    personWorksCount: '1',
    provenanceWithoutDate: 'Test provenance',
    aboutProvenance: 'Test about provenance',
    provenanceCategory: null,
    provenancePlaceholder: null,
    provenanceInternetPublic: false,
    provenanceLit: 'Test provenance lit',
    encodedId: 'test123',
    otherNumber: null,
    bernerAmpel: null,
    locationCount: 1,
    lastModified: '2023-01-01',
    multimediaRef: {
      module: 'test',
      totalSizeLnu: 1,
      items: [],
    },
    multimediaMainImageRef: {
      module: 'test',
      totalSizeLnu: 1,
      items: [],
    },
    personRef: {
      module: 'test',
      totalSizeLnu: 1,
      items: [],
    },
    personMultipleRef: {
      module: 'test',
      totalSizeLnu: 1,
      items: [],
    },
    contentDescription: [],
    objectARef: { module: 'test', totalSizeLnu: 1, items: [] },
    objectBRef: { module: 'test', totalSizeLnu: 1, items: [] },
    ownership: [],
    objectGroupRef: {
      module: 'test',
      totalSizeLnu: 1,
      items: [],
    },
    ownershipStatus: [],
    onlineCollectionRef: {
      module: 'test',
      totalSizeLnu: 1,
      items: [],
    },
    objectAMulRef: [],
    objectBMulRef: [],
    inventoryNumber: '123',
    ...overrides,
  };
}

/**
 * Create a mock Person object with all required properties
 */
export function createMockPerson(overrides: Partial<Person> = {}): Person {
  return {
    id: 456,
    lastModified: '2023-01-01',
    name: 'Test Artist',
    nameSort: 'Artist, Test',
    firstName: 'Test',
    lastName: 'Artist',
    dates: '1920-1990',
    birthYear: 1920,
    deathYear: 1990,
    birthDate: '1920',
    deathDate: '1990',
    birthPlace: 'Test City',
    deathPlace: 'Test City',
    biography: 'Test biography',
    nationality: 'Swiss',
    profession: 'Painter',
    title: 'Artist',
    gndLink: 'https://example.com/gnd',
    externalUrls: [],
    artworksRef: {
      module: 'test',
      totalSizeLnu: 1,
      items: [],
    },
    personsRef: {
      module: 'test',
      totalSizeLnu: 1,
      items: [],
    },
    ...overrides,
  };
}

/**
 * Create a mock MongoDB Collection object
 */
export function createMockCollection<T = unknown>(): jest.Mocked<{
  findOne: jest.Mock;
  find: jest.Mock;
  countDocuments: jest.Mock;
  aggregate: jest.Mock;
  insertOne: jest.Mock;
  insertMany: jest.Mock;
  updateOne: jest.Mock;
  updateMany: jest.Mock;
  deleteOne: jest.Mock;
  deleteMany: jest.Mock;
  createIndex: jest.Mock;
  dropIndex: jest.Mock;
  listIndexes: jest.Mock;
  estimatedDocumentCount: jest.Mock;
  distinct: jest.Mock;
  findOneAndUpdate: jest.Mock;
  findOneAndDelete: jest.Mock;
  findOneAndReplace: jest.Mock;
  bulkWrite: jest.Mock;
  watch: jest.Mock;
  mapReduce: jest.Mock;
  group: jest.Mock;
  stats: jest.Mock;
  isCapped: jest.Mock;
  options: jest.Mock;
  indexExists: jest.Mock;
  indexes: jest.Mock;
  drop: jest.Mock;
  rename: jest.Mock;
}> {
  return {
    findOne: jest.fn(),
    find: jest.fn(),
    countDocuments: jest.fn(),
    aggregate: jest.fn(),
    insertOne: jest.fn(),
    insertMany: jest.fn(),
    updateOne: jest.fn(),
    updateMany: jest.fn(),
    deleteOne: jest.fn(),
    deleteMany: jest.fn(),
    createIndex: jest.fn(),
    dropIndex: jest.fn(),
    listIndexes: jest.fn(),
    estimatedDocumentCount: jest.fn(),
    distinct: jest.fn(),
    findOneAndUpdate: jest.fn(),
    findOneAndDelete: jest.fn(),
    findOneAndReplace: jest.fn(),
    bulkWrite: jest.fn(),
    watch: jest.fn(),
    mapReduce: jest.fn(),
    group: jest.fn(),
    stats: jest.fn(),
    isCapped: jest.fn(),
    options: jest.fn(),
    indexExists: jest.fn(),
    indexes: jest.fn(),
    drop: jest.fn(),
    rename: jest.fn(),
  } as any;
}

/**
 * Creates a complete SolrArtwork mock object with all required properties
 */
export function createMockSolrArtwork(overrides: Partial<SolrArtwork> = {}): SolrArtwork {
  return {
    id: '12345',
    oid: '12345',
    title: 'Test Artwork',
    titleDate: null,
    titleFurther: null,
    date: null,
    dateSort: null,
    briefDescription: null,
    materialTechnique: null,
    dimensions: null,
    duration: null,
    creditline: null,
    inventoryKey: null,
    objectNumber: null,
    acquisitionYear: null,
    personSort: null,
    personList: null,
    multiplePersons: null,
    category: null,
    systematic: null,
    artisticMovements: [],
    keywords: [],
    location: [],
    provenance: [],
    literature: null,
    source: [],
    onView: null,
    recentAcquisition: null,
    thumbnailUrl: null,
    imageUrl: null,
    extraLargeImageUrl: null,
    lastModified: null,
    score: null,
    persons: [],
    personNames: [],
    personDates: [],
    encodedId: null,
    groupRefs: [],
    onViewTest: null,
    ...overrides,
  };
}
