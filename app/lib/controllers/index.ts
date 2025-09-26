/**
 * Controllers barrel export
 *
 * Central export point for all controller classes to simplify imports
 * and provide a clean interface for HTTP request handling.
 */

export { BaseController } from './base-controller';
export { CategoriesController } from './categories-controller';
export { KeywordsController } from './keywords-controller';
export { MovementsController } from './movements-controller';
export { PersonsController } from './persons-controller';
export { ArtworksController } from './artworks-controller';

// Re-export types
export type { ApiResponse, ApiErrorResponse, ApiResult } from './base-controller';
