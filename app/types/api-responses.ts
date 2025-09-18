/**
 * API Response Type Definitions for Kunsthaus Zürich Collection
 *
 * Comprehensive TypeScript interfaces and type guards for all API endpoints
 * in the Kunsthaus Zürich collection system. Provides type safety for
 * responses from artwork, person, search, and RAG (AI) endpoints.
 *
 * Key features:
 * - Generic response wrappers for consistent API structure
 * - Specialized types for artworks, persons, and search results
 * - Type guards for runtime type checking and validation
 * - Support for paginated responses and error handling
 * - RAG (Retrieval Augmented Generation) response types
 *
 * @fileoverview API response type definitions and validation utilities
 * @module types/api-responses
 */

import type { Artwork } from './artwork';
import type { Person } from './person';

/**
 * Generic API response wrapper interface
 *
 * Standard response structure used across all API endpoints to ensure
 * consistent client-side handling. Includes success indicators, data payload,
 * and error information.
 *
 * @template T - Type of the data payload
 *
 * @example
 * ```typescript
 * // Successful response
 * const response: ApiResponse<Artwork> = {
 *   success: true,
 *   data: { id: '123', title: 'Mona Lisa', ... }
 * };
 *
 * // Error response
 * const errorResponse: ApiResponse = {
 *   success: false,
 *   error: 'Artwork not found',
 *   message: 'The requested artwork with ID 123 does not exist'
 * };
 * ```
 */
export interface ApiResponse<T = unknown> {
  /** Indicates if the API request was successful */
  success: boolean;
  /** Response data payload (only present on success) */
  data?: T;
  /** Error message (only present on failure) */
  error?: string;
  /** Additional human-readable message */
  message?: string;
}

/**
 * Generic paginated response interface
 *
 * Used for API endpoints that return large datasets with pagination support.
 * Includes navigation metadata to support infinite scroll and page-based UIs.
 *
 * @template T - Type of items in the paginated collection
 *
 * @example
 * ```typescript
 * const artworksPage: PaginatedResponse<Artwork> = {
 *   items: [artwork1, artwork2, artwork3],
 *   total: 150,
 *   page: 2,
 *   pageSize: 20,
 *   hasNext: true,
 *   hasPrevious: true
 * };
 * ```
 */
export interface PaginatedResponse<T = unknown> {
  /** Array of items for the current page */
  items: T[];
  /** Total number of items across all pages */
  total: number;
  /** Current page number (optional, 1-based) */
  page?: number;
  /** Number of items per page */
  pageSize?: number;
  /** Whether there are more pages available */
  hasNext?: boolean;
  /** Whether there are previous pages available */
  hasPrevious?: boolean;
}

/**
 * Artwork collection response interface
 *
 * Response format for /api/artworks endpoint returning multiple artworks
 * with total count for pagination and UI display.
 */
export interface ArtworksResponse {
  /** Array of artwork objects */
  artworks: Artwork[];
  /** Total number of artworks matching the query */
  total: number;
}

/**
 * Single artwork response interface
 *
 * Response format for /api/artworks/[id] endpoint returning a single artwork.
 */
export interface ArtworkResponse {
  /** Single artwork object */
  data: Artwork;
}

/**
 * Artwork count response interface
 *
 * Response format for /api/artworks/count endpoint providing collection statistics.
 */
export interface ArtworkCountResponse {
  /** Total number of artworks in the collection */
  count: number;
}

/**
 * Persons collection response interface
 *
 * Response format for /api/persons endpoint returning multiple person/artist records
 * with total count for pagination support.
 */
export interface PersonsResponse {
  /** Array of person/artist objects */
  persons: Person[];
  /** Total number of persons matching the query */
  total: number;
}

/**
 * Single person response interface
 *
 * Response format for /api/persons/[id] endpoint returning a single person/artist record.
 */
export interface PersonResponse {
  /** Single person/artist object */
  data: Person;
}

/**
 * Generic search response interface
 *
 * Universal response format for search endpoints, supporting both artwork
 * and person searches with query context and applied filters.
 *
 * @template T - Type of search results (Artwork | Person)
 *
 * @example
 * ```typescript
 * const searchResults: SearchResponse<Artwork> = {
 *   results: [artwork1, artwork2],
 *   total: 42,
 *   query: 'impressionist paintings',
 *   filters: { category: ['Painting'], dateFrom: 1860, dateTo: 1920 }
 * };
 * ```
 */
export interface SearchResponse<T = unknown> {
  /** Array of search result objects */
  results: T[];
  /** Total number of results matching the search query */
  total: number;
  /** Original search query string */
  query: string;
  /** Applied search filters and parameters */
  filters?: Record<string, unknown>;
}

/**
 * Artistic movements response interface
 *
 * Response format for /api/movements endpoint providing available
 * artistic movements with artwork counts for filtering UIs.
 */
export interface MovementsResponse {
  /** Array of artistic movement objects */
  movements: Array<{
    /** Unique identifier for the artistic movement */
    id: string;
    /** Display name of the artistic movement */
    name: string;
    /** Number of artworks associated with this movement */
    count: number;
  }>;
}

/**
 * Standardized error response interface
 *
 * Consistent error format across all API endpoints, supporting structured
 * error handling with error codes and additional context details.
 *
 * @example
 * ```typescript
 * const errorResponse: ErrorResponse = {
 *   error: 'Artwork not found',
 *   message: 'The artwork with ID "123" does not exist in the collection',
 *   code: 'ARTWORK_NOT_FOUND',
 *   details: { requestedId: '123', endpoint: '/api/artworks/123' }
 * };
 * ```
 */
export interface ErrorResponse {
  /** Primary error message */
  error: string;
  /** Additional human-readable error description */
  message?: string;
  /** Structured error code for programmatic handling */
  code?: string;
  /** Additional context and debugging information */
  details?: Record<string, unknown>;
}

/**
 * RAG query analysis response interface
 *
 * Response from /api/rag/query endpoint that analyzes user queries
 * and classifies them for appropriate handling by the AI system.
 *
 * @example
 * ```typescript
 * const queryAnalysis: RagQueryResponse = {
 *   query: 'Show me impressionist paintings from the 1880s',
 *   classification: 'artwork_search',
 *   confidence: 0.95,
 *   filters: { artisticMovements: ['Impressionism'], dateFrom: 1880, dateTo: 1889 }
 * };
 * ```
 */
export interface RagQueryResponse {
  /** Original user query string */
  query: string;
  /** AI-determined query classification (e.g., 'artwork_search', 'person_search') */
  classification: string;
  /** Confidence score for the classification (0-1) */
  confidence: number;
  /** Extracted search filters and parameters */
  filters?: Record<string, unknown>;
}

/**
 * RAG answer generation response interface
 *
 * Response from /api/rag/answer endpoints containing AI-generated answers
 * with source citations and metadata for transparency.
 *
 * @example
 * ```typescript
 * const ragAnswer: RagAnswerResponse = {
 *   answer: 'The Impressionist movement emerged in the 1860s...',
 *   query: 'Tell me about Impressionism',
 *   sources: [
 *     { id: 123, title: 'Water Lilies by Monet', relevanceScore: 0.92 },
 *     { id: 456, title: 'Impression, Sunrise by Monet', relevanceScore: 0.87 }
 *   ],
 *   metadata: { model: 'gpt-4', processingTime: 1250, tokensUsed: 340 }
 * };
 * ```
 */
export interface RagAnswerResponse {
  /** AI-generated answer text */
  answer: string;
  /** Original user query */
  query: string;
  /** Source artworks or persons used for the answer */
  sources: Array<{
    /** Database ID of the source item */
    id: number;
    /** Display title of the source item */
    title: string;
    /** Relevance score for this source (0-1) */
    relevanceScore: number;
  }>;
  /** Additional processing metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Language detection response interface
 *
 * Response from language detection endpoints, used to determine
 * the language of user queries for proper localization.
 *
 * @example
 * ```typescript
 * const langDetection: LanguageDetectionResponse = {
 *   language: 'de',
 *   confidence: 0.98,
 *   supportedLanguages: ['en', 'de', 'fr']
 * };
 * ```
 */
export interface LanguageDetectionResponse {
  /** Detected language code (ISO 639-1) */
  language: string;
  /** Confidence score for the detection (0-1) */
  confidence: number;
  /** List of languages supported by the system */
  supportedLanguages: string[];
}

/**
 * Type guard utilities for runtime type checking and validation
 *
 * These functions provide type-safe ways to check API responses at runtime,
 * enabling proper error handling and response processing.
 */

/**
 * Type guard to check if a response is an error response
 *
 * @param response - Unknown response object to check
 * @returns True if response is an ErrorResponse
 *
 * @example
 * ```typescript
 * const response = await fetch('/api/artworks');
 * const data = await response.json();
 *
 * if (isErrorResponse(data)) {
 *   console.error('API Error:', data.error);
 *   return;
 * }
 *
 * // data is now typed as non-error response
 * ```
 */
export function isErrorResponse(response: unknown): response is ErrorResponse {
  return (
    typeof response === 'object' &&
    response !== null &&
    'error' in response &&
    typeof (response as ErrorResponse).error === 'string'
  );
}

/**
 * Type guard to check if a response follows the ApiResponse structure
 *
 * @template T - Expected type of the data payload
 * @param response - Unknown response object to check
 * @returns True if response is an ApiResponse<T>
 *
 * @example
 * ```typescript
 * const data = await response.json();
 *
 * if (isApiResponse<Artwork[]>(data)) {
 *   if (data.success) {
 *     console.log('Artworks:', data.data);
 *   } else {
 *     console.error('Error:', data.error);
 *   }
 * }
 * ```
 */
export function isApiResponse<T>(
  response: unknown
): response is ApiResponse<T> {
  return (
    typeof response === 'object' &&
    response !== null &&
    'success' in response &&
    typeof (response as ApiResponse<T>).success === 'boolean'
  );
}

/**
 * Type guard to check if a response is a paginated response
 *
 * @template T - Expected type of items in the paginated collection
 * @param response - Unknown response object to check
 * @returns True if response is a PaginatedResponse<T>
 *
 * @example
 * ```typescript
 * const data = await response.json();
 *
 * if (isPaginatedResponse<Artwork>(data)) {
 *   console.log(`Found ${data.total} artworks, showing ${data.items.length}`);
 *   data.items.forEach(artwork => console.log(artwork.title));
 * }
 * ```
 */
export function isPaginatedResponse<T>(
  response: unknown
): response is PaginatedResponse<T> {
  return (
    typeof response === 'object' &&
    response !== null &&
    'items' in response &&
    'total' in response &&
    Array.isArray((response as PaginatedResponse<T>).items) &&
    typeof (response as PaginatedResponse<T>).total === 'number'
  );
}
