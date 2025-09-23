/**
 * Type Guards and Assertion Utilities
 *
 * Provides type-safe ways to handle unknown types and validate objects
 * at runtime. These utilities work with existing type definitions in the project.
 */

import type { SolrArtwork, SolrSearchResponse } from '@/app/lib/solr/types';
import type { Artwork } from '@/app/types/artwork';
import type { Person } from '@/app/types/person';

/**
 * Type guard to check if an object is a valid SolrArtwork
 */
export function isValidSolrArtwork(obj: any): obj is SolrArtwork {
  return typeof obj === 'object' && obj !== null && 'oid' in obj && typeof obj.oid === 'string';
}

/**
 * Type guard to check if an object is a valid SolrSearchResponse
 */
export function isValidSolrSearchResponse(obj: any): obj is SolrSearchResponse {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'artworks' in obj &&
    'total' in obj &&
    Array.isArray(obj.artworks) &&
    typeof obj.total === 'number'
  );
}

/**
 * Type guard to check if an object is a valid Artwork
 */
export function isValidArtwork(obj: any): obj is Artwork {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'title' in obj &&
    typeof obj.id === 'number' &&
    typeof obj.title === 'string'
  );
}

/**
 * Type guard to check if an object is a valid Person
 */
export function isValidPerson(obj: any): obj is Person {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'name' in obj &&
    typeof obj.id === 'number' &&
    typeof obj.name === 'string'
  );
}

/**
 * Type guard to check if an object is an Error
 */
export function isError(obj: any): obj is Error {
  return (
    obj instanceof Error ||
    (typeof obj === 'object' && obj !== null && 'message' in obj && typeof obj.message === 'string')
  );
}

/**
 * Assert that an object is a SolrArtwork, throwing if not
 */
export function assertSolrArtwork(obj: any): SolrArtwork {
  if (!isValidSolrArtwork(obj)) {
    throw new Error('Invalid SolrArtwork object');
  }
  return obj;
}

/**
 * Assert that an object is a SolrSearchResponse, throwing if not
 */
export function assertSolrSearchResponse(obj: any): SolrSearchResponse {
  if (!isValidSolrSearchResponse(obj)) {
    throw new Error('Invalid SolrSearchResponse object');
  }
  return obj;
}

/**
 * Assert that an object is an Artwork, throwing if not
 */
export function assertArtwork(obj: any): Artwork {
  if (!isValidArtwork(obj)) {
    throw new Error('Invalid Artwork object');
  }
  return obj;
}

/**
 * Assert that an object is a Person, throwing if not
 */
export function assertPerson(obj: any): Person {
  if (!isValidPerson(obj)) {
    throw new Error('Invalid Person object');
  }
  return obj;
}

/**
 * Safely get error message from error object
 */
export function getErrorMessage(error: any): string {
  if (isError(error)) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'Unknown error occurred';
}

/**
 * Safely access property on object with fallback
 */
export function safeGet<T>(obj: any, key: string, fallback: T): T {
  if (typeof obj === 'object' && obj !== null && key in obj) {
    return obj[key] ?? fallback;
  }
  return fallback;
}

/**
 * Type guard for objects with specific property
 */
export function hasProperty<K extends string>(obj: any, key: K): obj is Record<K, any> {
  return typeof obj === 'object' && obj !== null && key in obj;
}

/**
 * Type guard for objects with string property
 */
export function hasStringProperty<K extends string>(obj: any, key: K): obj is Record<K, string> {
  return hasProperty(obj, key) && typeof obj[key] === 'string';
}

/**
 * Type guard for objects with number property
 */
export function hasNumberProperty<K extends string>(obj: any, key: K): obj is Record<K, number> {
  return hasProperty(obj, key) && typeof obj[key] === 'number';
}

/**
 * Type guard for objects with array property
 */
export function hasArrayProperty<K extends string>(obj: any, key: K): obj is Record<K, any[]> {
  return hasProperty(obj, key) && Array.isArray(obj[key]);
}
