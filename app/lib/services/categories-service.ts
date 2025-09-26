/**
 * Categories Service
 *
 * Business logic for handling category-related operations including
 * retrieval from Solr facets. Abstracts Solr operations and provides
 * a clean interface for category management.
 */

import { apiLogger } from '@/app/lib/logger';
import { solrClient } from '@/app/lib/solr';
import { unstable_cache } from 'next/cache';

export interface CategoryWithCount {
  id: string;
  name: string;
  count: number;
}

/**
 * Service class for category-related operations
 */
export class CategoriesService {
  /**
   * Retrieves all categories with their associated artwork counts
   * Uses Solr facets to get category data efficiently
   * Results are cached for improved performance using Next.js unstable_cache
   *
   * @returns Promise<CategoryWithCount[]> Categories sorted by count (desc) then name (asc)
   */
  async getCategoriesWithCounts(): Promise<CategoryWithCount[]> {
    // Create a cached function for categories
    const getCachedCategories = unstable_cache(
      () => this.fetchCategoriesFromSolr(),
      ['categories'],
      {
        tags: ['categories'],
        revalidate: 3600, // 1 hour
      }
    );

    return getCachedCategories();
  }

  /**
   * Internal method to fetch categories from Solr
   */
  private async fetchCategoriesFromSolr(): Promise<CategoryWithCount[]> {
    try {
      // Get categories from Solr facets
      const result = await solrClient.searchArtworks({
        pageSize: 1, // We only need facets, not actual artworks
        start: 0,
      });

      // Transform Solr facets to match the expected format
      const categories = result.facets.categories.map(facet => ({
        id: facet.value,
        name: facet.value,
        count: facet.count,
      }));

      // Sort by count descending, then by name ascending
      categories.sort((a, b) => {
        if (b.count !== a.count) {
          return b.count - a.count;
        }
        return a.name.localeCompare(b.name);
      });

      return categories;
    } catch (error) {
      apiLogger.error({ error }, 'Error in CategoriesService.getCategoriesWithCounts');
      throw new Error('Failed to fetch categories with counts');
    }
  }
}
