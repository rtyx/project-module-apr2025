/**
 * Provenance Statuses Service
 *
 * Business logic for handling provenance status-related operations including
 * retrieval from Solr facets. Abstracts Solr operations and provides
 * a clean interface for provenance status management.
 */

import { apiLogger } from '@/app/lib/logger';
import { solrClient } from '@/app/lib/solr';
import { unstable_cache } from 'next/cache';

export interface ProvenanceStatusWithCount {
  name: string;
  count: number;
}

/**
 * Service class for provenance status-related operations
 */
export class ProvenanceStatusesService {
  /**
   * Retrieves all provenance statuses with their associated artwork counts
   * Uses Solr facets to get provenance status data efficiently
   * Results are cached for improved performance using Next.js unstable_cache
   *
   * @returns Promise<ProvenanceStatusWithCount[]> Provenance statuses sorted by count (desc) then name (asc)
   */
  async getProvenanceStatusesWithCounts(): Promise<ProvenanceStatusWithCount[]> {
    // Create a cached function for provenance statuses
    const getCachedProvenanceStatuses = unstable_cache(
      () => this.fetchProvenanceStatusesFromSolr(),
      ['provenance-statuses'],
      {
        tags: ['provenance-statuses'],
        revalidate: 3600, // 1 hour
      }
    );

    return getCachedProvenanceStatuses();
  }

  /**
   * Internal method to fetch provenance statuses from Solr
   */
  private async fetchProvenanceStatusesFromSolr(): Promise<ProvenanceStatusWithCount[]> {
    try {
      // Get provenance statuses from Solr facets
      const result = await solrClient.searchArtworks({
        query: '*:*',
        pageSize: 0, // We only want facets, not actual results
      });

      // Extract provenance categories from facets
      const provenanceCategories = result.facets.provenanceCategories;

      // Check if provenance categories exist (but allow empty arrays)
      if (!provenanceCategories) {
        throw new Error('No provenance categories found in Solr response');
      }

      // Transform Solr facets to match the expected format
      const provenanceStatuses = provenanceCategories.map(facet => ({
        name: facet.value,
        count: facet.count,
      }));

      // Sort by count descending, then by name ascending
      provenanceStatuses.sort((a, b) => {
        if (b.count !== a.count) {
          return b.count - a.count;
        }
        return a.name.localeCompare(b.name);
      });

      return provenanceStatuses;
    } catch (error) {
      apiLogger.error(
        { error },
        'Error in ProvenanceStatusesService.getProvenanceStatusesWithCounts'
      );
      throw new Error('Failed to fetch provenance statuses with counts');
    }
  }
}
