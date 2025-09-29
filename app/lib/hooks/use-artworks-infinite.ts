import { buildApiUrl, getSafeLocale } from '@/app/lib/utils/api-url';
import { useInfiniteQuery } from '@tanstack/react-query';

export interface ArtworksInfiniteParams {
  pageSize: number;
  search?: string;
  fromYear?: number;
  toYear?: number;
  viewType?: 'grid' | 'table';
  person?: number;
  categories?: string[];
  keywords?: string[];
  artisticMovements?: string[];
  provenanceStatuses?: string[];
}

export function useArtworksInfinite(params: ArtworksInfiniteParams, locale: string = 'de') {
  // Create a more stable query key by normalizing parameters
  const normalizedParams = {
    ...params,
    // Normalize empty strings and empty arrays to undefined for better caching
    search: params.search || undefined,
    person: params.person || undefined,
    categories: params.categories?.length ? params.categories : undefined,
    keywords: params.keywords?.length ? params.keywords : undefined,
    artisticMovements: params.artisticMovements?.length ? params.artisticMovements : undefined,
    provenanceStatuses: params.provenanceStatuses?.length ? params.provenanceStatuses : undefined,
  };

  const queryKey = ['artworks-infinite', normalizedParams, locale];

  // Use React Query for infinite loading
  const { data, isLoading, error, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useInfiniteQuery({
      queryKey,
      queryFn: async ({ pageParam = 1 }) => {
        const searchParams = new URLSearchParams();

        // Add all parameters to the query string
        Object.entries(normalizedParams).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            // Map fromYear and toYear to from and to for the API, and search to q
            const apiKey =
              key === 'fromYear' ? 'from' : key === 'toYear' ? 'to' : key === 'search' ? 'q' : key;

            if (Array.isArray(value)) {
              if (value.length > 0) {
                searchParams.set(apiKey, value.join(','));
              }
            } else {
              searchParams.set(apiKey, String(value));
            }
          }
        });

        // Add page parameter
        searchParams.set('page', String(pageParam));
        searchParams.set('pageSize', String(params.pageSize));

        // Always request artworks with images
        searchParams.set('withImages', 'true');

        const response = await fetch(
          buildApiUrl(`artworks?${searchParams.toString()}`, getSafeLocale(locale))
        );
        if (!response.ok) {
          throw new Error('Failed to fetch artworks');
        }
        const apiResponse = await response.json();
        // The API wraps responses in a 'data' object as per ApiResponse<T> interface
        // This is the standard response format defined in BaseController.createSuccessResponse()
        if (!apiResponse.data) {
          throw new Error('Invalid API response format');
        }
        return apiResponse.data;
      },
      initialPageParam: 1,
      getNextPageParam: (lastPage, allPages) => {
        const hasMore = lastPage.artworks?.length === params.pageSize;
        return hasMore ? allPages.length + 1 : undefined;
      },
    });

  return {
    data,
    isLoading,
    error,
    hasNextPage: hasNextPage || false,
    isFetchingNextPage: isFetchingNextPage || false,
    fetchNextPage,
  };
}
