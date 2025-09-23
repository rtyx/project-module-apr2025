/**
 * Query analysis and processing utilities
 */

/**
 * Checks if a query is complex (2 or more words)
 *
 * @param query - Query string to analyze
 * @returns boolean - True if query has 2+ words, false otherwise
 *
 * @example
 * ```typescript
 * isComplexQuery('monet'); // false
 * isComplexQuery('impressionist paintings'); // true
 * isComplexQuery('  '); // false
 * ```
 */
export function isComplexQuery(query: string): boolean {
  if (!query || query.trim().length === 0) return false;
  const words = query.trim().split(/\s+/);
  return words.length >= 2;
}

/**
 * Sanitizes a query string by trimming whitespace
 *
 * @param query - Query string to sanitize
 * @returns string - Sanitized query string
 *
 * @example
 * ```typescript
 * sanitizeQuery('  impressionist paintings  '); // 'impressionist paintings'
 * sanitizeQuery(''); // ''
 * ```
 */
export function sanitizeQuery(query: string): string {
  return query?.trim() || '';
}

/**
 * Determines the search strategy based on query complexity
 *
 * @param query - Query string to analyze
 * @returns 'semantic' | 'solr' - Recommended search strategy
 *
 * @example
 * ```typescript
 * getSearchStrategy('monet'); // 'solr'
 * getSearchStrategy('impressionist landscape paintings'); // 'semantic'
 * ```
 */
export function getSearchStrategy(query: string): 'semantic' | 'solr' {
  return isComplexQuery(query) ? 'semantic' : 'solr';
}
