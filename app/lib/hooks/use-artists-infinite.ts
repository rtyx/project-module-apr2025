import { useInfiniteQuery } from '@tanstack/react-query';

export interface ArtistsInfiniteParams {
  pageSize: number;
  search?: string;
}

export function useArtistsInfinite(params: ArtistsInfiniteParams) {
  // Create a more stable query key by normalizing parameters
  const normalizedParams = {
    ...params,
    // Normalize empty strings to undefined for better caching
    search: params.search || undefined,
  };
  
  const queryKey = ['artists-infinite', normalizedParams];
  
  return useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam = 1 }) => {
      const searchParams = new URLSearchParams();
      
      // Add all parameters to the query string
      Object.entries(normalizedParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          // Map 'search' parameter to 'q' for the API
          const apiKey = key === 'search' ? 'q' : key;
          searchParams.set(apiKey, String(value));
        }
      });
      
      // Add page parameter
      searchParams.set('page', String(pageParam));
      searchParams.set('limit', String(params.pageSize));
      
      const response = await fetch(`/api/artists?${searchParams.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch artists');
      }
      return response.json();
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const hasMore = lastPage.data.length === params.pageSize;
      return hasMore ? allPages.length + 1 : undefined;
    },
    // Increased cache time to reduce refetches
    staleTime: 8 * 60 * 1000, // 8 minutes
    gcTime: 15 * 60 * 1000, // Keep in cache for 15 minutes
    // Keep previous data while fetching new data to prevent loading states
    placeholderData: (previousData) => previousData,
  });
}
