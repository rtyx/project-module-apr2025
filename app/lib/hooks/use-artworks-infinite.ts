import { useInfiniteQuery } from '@tanstack/react-query';

export interface ArtworksInfiniteParams {
  pageSize: number;
  search?: string;
  fromYear?: number;
  toYear?: number;
  withImages?: boolean;
  viewType?: 'grid' | 'table';
  artist?: number;
  categories?: string[];
  keywords?: string[];
  imgSize?: string;
}

export function useArtworksInfinite(params: ArtworksInfiniteParams) {
  // Create a more stable query key by normalizing parameters
  const normalizedParams = {
    ...params,
    // Normalize empty strings and empty arrays to undefined for better caching
    search: params.search || undefined,
    artist: params.artist || undefined,
    categories: params.categories?.length ? params.categories : undefined,
    keywords: params.keywords?.length ? params.keywords : undefined,
  };
  
  const queryKey = ['artworks-infinite', normalizedParams];
  
  return useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam = 1 }) => {
      const searchParams = new URLSearchParams();
      
      // Add all parameters to the query string
      Object.entries(normalizedParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          // Map fromYear and toYear to from and to for the API
          const apiKey = key === 'fromYear' ? 'from' : key === 'toYear' ? 'to' : key;
          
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
      
      // Use 514px thumbnails by default for better performance in grid view
      if (!params.imgSize) {
        searchParams.set('imgSize', '514');
      }
      
      const response = await fetch(`/api/artworks?${searchParams.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch artworks');
      }
      return response.json();
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const hasMore = lastPage.artworks.length === params.pageSize;
      return hasMore ? allPages.length + 1 : undefined;
    },
    // Increased cache time to reduce refetches
    staleTime: 8 * 60 * 1000, // 8 minutes
    gcTime: 15 * 60 * 1000, // Keep in cache for 15 minutes
    // Keep previous data while fetching new data to prevent loading states
    placeholderData: (previousData) => previousData,
  });
}
