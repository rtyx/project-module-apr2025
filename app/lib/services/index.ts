/**
 * Services barrel export
 *
 * Central export point for all service classes to simplify imports
 * and provide a clean interface for the application services.
 */

export { CategoriesService } from './categories-service';
export { KeywordsService } from './keywords-service';
export { MovementsService } from './movements-service';
export { PersonsService } from './persons-service';
export { ProvenanceStatusesService } from './provenance-statuses-service';

// Re-export types
export type { CategoryWithCount } from './categories-service';
export type { KeywordWithCount } from './keywords-service';
export type { MovementWithCount } from './movements-service';
export type { PersonNameResult, PersonSearchResult } from './persons-service';
export type { ProvenanceStatusWithCount } from './provenance-statuses-service';
