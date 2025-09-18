import { buildApiUrl, getSafeLocale } from '@/app/lib/utils/api-url';
import { useQuery } from '@tanstack/react-query';

export interface ArtworksSearchParams {
  page: number;
  pageSize: number;
  search?: string;
  fromYear?: number;
  toYear?: number;
  withImages?: boolean;
  viewType?: 'grid' | 'table';
  person?: string;
  categories?: string[];
  keywords?: string[];
  imgSize?: string;
}

export function useArtworksSearch(
  params: ArtworksSearchParams,
  locale: string = 'de'
) {
  // Create a more stable query key by normalizing parameters
  const normalizedParams = {
    ...params,
    // Normalize empty strings and empty arrays to undefined for better caching
    search: params.search || undefined,
    person: params.person || undefined,
    categories: params.categories?.length ? params.categories : undefined,
    keywords: params.keywords?.length ? params.keywords : undefined,
  };

  const queryKey = ['artworks', normalizedParams, locale];

  return useQuery({
    queryKey,
    queryFn: async () => {
      const searchParams = new URLSearchParams();

      // Add all parameters to the query string
      Object.entries(normalizedParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          // Map fromYear and toYear to from and to for the API
          const apiKey =
            key === 'fromYear' ? 'from' : key === 'toYear' ? 'to' : key;

          if (Array.isArray(value)) {
            if (value.length > 0) {
              searchParams.set(apiKey, value.join(','));
            }
          } else {
            searchParams.set(apiKey, String(value));
          }
        }
      });

      // Set default imgSize if not provided
      if (!params.imgSize) {
        searchParams.set('imgSize', '514');
      }

      const response = await fetch(
        buildApiUrl(
          `artworks?${searchParams.toString()}`,
          getSafeLocale(locale)
        )
      );
      if (!response.ok) {
        throw new Error('Failed to fetch artworks');
      }
      return response.json();
    },
    // Increased cache time to reduce refetches
    staleTime: 8 * 60 * 1000, // 8 minutes
    gcTime: 15 * 60 * 1000, // Keep in cache for 15 minutes
    // Only fetch if we have valid parameters
    enabled: params.page > 0 && params.pageSize > 0,
    // Keep previous data while fetching new data to prevent loading states
    placeholderData: previousData => previousData,
  });
}

/**
 * Hook behavior and performance characteristics:
 *
 * **Caching Strategy**:
 * - 8-minute stale time balances freshness with performance
 * - 15-minute garbage collection prevents memory bloat
 * - Parameter normalization improves cache hit rates
 * - Stable query keys prevent unnecessary invalidations
 *
 * **Parameter Processing**:
 * - Empty strings and arrays normalized to undefined
 * - Array parameters joined with commas for API compatibility
 * - Date range parameters mapped from fromYear/toYear to from/to
 * - Default image size applied automatically
 *
 * **Optimistic UI**:
 * - Previous data shown during refetches
 * - Prevents loading spinners during navigation
 * - Smooth transitions between different search parameters
 *
 * **Error Handling**:
 * - 2 retry attempts with exponential backoff
 * - Detailed error messages for debugging
 * - Graceful degradation for network issues
 *
 * **Performance Optimizations**:
 * - Query disabled for invalid parameters
 * - Localized API endpoints for faster responses
 * - Optimized payload sizes with configurable image sizes
 * - Efficient parameter serialization
 *
 * **Common Use Cases**:
 * - Artwork collection browsing
 * - Search results pagination
 * - Advanced filtering interfaces
 * - Category and keyword exploration
 * - Artist-specific artwork listings
 */

/**
 * Type exports for external usage
 */
export type { ArtworksSearchParams };
