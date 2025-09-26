/**
 * Artworks Service
 *
 * Business logic for handling artwork-related operations, including
 * individual artwork retrieval with caching. Provides a clean interface
 * between the controller and repository layers.
 */

import { apiLogger } from '@/app/lib/logger';
import {
  ArtworkFindByIdOptions,
  ArtworkFindResult,
  ArtworkRepository,
} from '@/app/lib/repositories/artwork-repository';
import { type ArtworkSearchParams, searchArtworks } from '@/app/lib/search-service';
import { solrClient } from '@/app/lib/solr';
import type { ArtworksResponse } from '@/app/types/api-responses';
import { unstable_cache } from 'next/cache';

/**
 * Service class for artwork-related operations
 */
export class ArtworksService {
  constructor(private readonly artworkRepository: ArtworkRepository) {}

  /**
   * Get artwork by ID with caching
   * Results are cached for improved performance using Next.js unstable_cache
   *
   * @param options - Options including artwork ID and language
   * @returns Promise<ArtworkFindResult> The artwork results with found status
   */
  async getArtworkById(options: ArtworkFindByIdOptions): Promise<ArtworkFindResult> {
    const { id, lang } = options;

    // Create a cached function for this specific artwork
    const getCachedArtwork = unstable_cache(
      () => this.fetchArtworkFromRepository(options),
      [`artwork-${id}-${lang || 'all'}`],
      {
        tags: ['artwork', `artwork-${id}`],
        revalidate: 3600, // 1 hour
      }
    );

    return getCachedArtwork();
  }

  /**
   * Internal method to fetch artwork from a repository
   */
  private async fetchArtworkFromRepository(
    options: ArtworkFindByIdOptions
  ): Promise<ArtworkFindResult> {
    try {
      const result = await this.artworkRepository.findById(options);

      apiLogger.debug(
        {
          artworkId: options.id,
          lang: options.lang,
          found: result.found,
        },
        'Artwork fetched from repository'
      );

      return result;
    } catch (error) {
      apiLogger.error(
        {
          error,
          artworkId: options.id,
          lang: options.lang,
        },
        'Error in ArtworksService.getArtworkById'
      );
      throw new Error(`Failed to fetch artwork with id: ${options.id}`);
    }
  }

  /**
   * Search artworks with caching
   * Results are cached for improved performance using Next.js unstable_cache
   *
   * @param params - Search parameters including filters and pagination
   * @returns Promise with artworks, total count, facets, and pagination info
   */
  async searchArtworks(params: ArtworkSearchParams): Promise<any> {
    const searchKey = Buffer.from(JSON.stringify(params)).toString('base64');

    // Create a cached function for this specific search
    const getCachedSearch = unstable_cache(
      () => this.fetchArtworksSearchFromSolr(params),
      [`artworks-search-${searchKey}`],
      {
        tags: ['artworks', 'search'],
        revalidate: 300, // 5 minutes
      }
    );

    return getCachedSearch();
  }

  /**
   * Get artworks by IDs with caching
   * Results are cached for improved performance using Next.js unstable_cache
   *
   * @param ids - Array of artwork IDs
   * @returns Promise<ArtworksResponse> Artworks response with total count
   */
  async getArtworksByIds(ids: number[]): Promise<ArtworksResponse> {
    if (ids.length === 0) {
      return { artworks: [], total: 0 };
    }

    const idsKey = ids.toSorted((a, b) => a - b).join(',');

    // Create a cached function for this specific bulk request
    const getCachedBulk = unstable_cache(
      () => this.fetchArtworksByIdsFromSolr(ids),
      [`artworks-bulk-${idsKey}`],
      {
        tags: ['artworks'],
        revalidate: 1800, // 30 minutes
      }
    );

    return getCachedBulk();
  }

  /**
   * Internal method to fetch artworks searches from Solr
   */
  private async fetchArtworksSearchFromSolr(params: ArtworkSearchParams): Promise<any> {
    try {
      const result = await searchArtworks(params);

      apiLogger.debug(
        {
          query: params.query,
          page: params.page,
          totalResults: result.total,
        },
        'Artworks search fetched from Solr'
      );

      return result;
    } catch (error) {
      apiLogger.error(
        {
          error,
          params,
        },
        'Error in ArtworksService.searchArtworks'
      );
      throw new Error('Failed to search artworks');
    }
  }

  /**
   * Internal method to fetch artworks by IDs from Solr
   */
  private async fetchArtworksByIdsFromSolr(ids: number[]): Promise<ArtworksResponse> {
    try {
      const result = await solrClient.findArtworksByIds(ids);

      apiLogger.debug(
        {
          requestedIds: ids.length,
          foundArtworks: result.total,
        },
        'Artworks bulk fetch from Solr'
      );

      return {
        artworks: result.artworks,
        total: result.total,
      };
    } catch (error) {
      apiLogger.error(
        {
          error,
          ids,
        },
        'Error in ArtworksService.getArtworksByIds'
      );
      throw new Error('Failed to fetch artworks by IDs');
    }
  }
}
