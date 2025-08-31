/**
 * TypeScript interfaces for API response types
 * Ensures type safety across all API endpoints
 */

import type { Artwork } from './artwork';
import type { Person } from './person';

// Generic API response wrapper
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Generic paginated response
export interface PaginatedResponse<T = unknown> {
  items: T[];
  total: number;
  page?: number;
  pageSize?: number;
  hasNext?: boolean;
  hasPrevious?: boolean;
}

// Artwork-specific API responses
export interface ArtworksResponse {
  artworks: Artwork[];
  total: number;
}

export interface ArtworkResponse {
  data: Artwork;
}

export interface ArtworkCountResponse {
  count: number;
}

// Person-specific API responses
export interface PersonsResponse {
  persons: Person[];
  total: number;
}

export interface PersonResponse {
  data: Person;
}

// Search and filter responses
export interface SearchResponse<T = unknown> {
  results: T[];
  total: number;
  query: string;
  filters?: Record<string, unknown>;
}

// Movement response
export interface MovementsResponse {
  movements: Array<{
    id: string;
    name: string;
    count: number;
  }>;
}

// Error responses
export interface ErrorResponse {
  error: string;
  message?: string;
  code?: string;
  details?: Record<string, unknown>;
}

// RAG-specific responses
export interface RagQueryResponse {
  query: string;
  classification: string;
  confidence: number;
  filters?: Record<string, unknown>;
}

export interface RagAnswerResponse {
  answer: string;
  query: string;
  sources: Array<{
    id: number;
    title: string;
    relevanceScore: number;
  }>;
  metadata?: Record<string, unknown>;
}

// Language detection response
export interface LanguageDetectionResponse {
  language: string;
  confidence: number;
  supportedLanguages: string[];
}

// Type guards for runtime type checking
export function isErrorResponse(response: unknown): response is ErrorResponse {
  return (
    typeof response === 'object' &&
    response !== null &&
    'error' in response &&
    typeof (response as ErrorResponse).error === 'string'
  );
}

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
