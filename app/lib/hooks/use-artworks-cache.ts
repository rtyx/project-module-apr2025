import { useQuery } from '@tanstack/react-query';

export interface ArtworksSearchParams {
  page: number;
  pageSize: number;
  search?: string;
  fromYear?: number;
  toYear?: number;
  withImages?: boolean;
  viewType?: 'grid' | 'table';
  artist?: string;
  categories?: string[];
  keywords?: string[];
  imgSize?: string;
}

export function useArtworksSearch(params: ArtworksSearchParams) {
  // Create a stable query key that includes all search parameters
  const queryKey = ['artworks', params];
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      
      // Add all parameters to the query string
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            if (value.length > 0) {
              searchParams.set(key, value.join(','));
            }
          } else {
            searchParams.set(key, String(value));
          }
        }
      });
      
      // Set default imgSize if not provided
      if (!params.imgSize) {
        searchParams.set('imgSize', '400');
      }
      
      const response = await fetch(`/api/artworks?${searchParams.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch artworks');
      }
      return response.json();
    },
    // Cache artworks for 4 minutes
    staleTime: 4 * 60 * 1000,
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    // Only fetch if we have valid parameters
    enabled: params.page > 0 && params.pageSize > 0,
  });
} 