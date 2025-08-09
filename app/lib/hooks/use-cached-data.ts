import { useQuery } from '@tanstack/react-query';

// Hook for categories
export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await fetch('/api/categories');
      if (!response.ok) {
        throw new Error('Failed to fetch categories');
      }
      return response.json();
    },
    // Cache categories for 60 minutes since they rarely change
    staleTime: 60 * 60 * 1000,
    gcTime: 120 * 60 * 1000, // Keep in cache for 2 hours
  });
}

// Hook for keywords
export function useKeywords() {
  return useQuery({
    queryKey: ['keywords'],
    queryFn: async () => {
      const response = await fetch('/api/keywords');
      if (!response.ok) {
        throw new Error('Failed to fetch keywords');
      }
      return response.json();
    },
    // Cache keywords for 60 minutes since they rarely change
    staleTime: 60 * 60 * 1000,
    gcTime: 120 * 60 * 1000, // Keep in cache for 2 hours
  });
}

// Hook for movements
export function useMovements() {
  return useQuery({
    queryKey: ['movements'],
    queryFn: async () => {
      const response = await fetch('/api/movements');
      if (!response.ok) {
        throw new Error('Failed to fetch movements');
      }
      return response.json();
    },
    // Cache movements for 60 minutes since they rarely change
    staleTime: 60 * 60 * 1000,
    gcTime: 120 * 60 * 1000, // Keep in cache for 2 hours
  });
}

// Hook for artists with search
export function useArtists(search: string = '', page: number = 1) {
  return useQuery({
    queryKey: ['artists', search, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (page) params.set('page', page.toString());
      params.set('limit', search ? '50' : '1000'); // Limit search results, get more for full list
      
      const response = await fetch(`/api/artists?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch artists');
      }
      return response.json();
    },
    // Cache configuration
    staleTime: search ? 2 * 60 * 1000 : 10 * 60 * 1000, // Shorter cache for search results
    gcTime: 20 * 60 * 1000, // Keep in cache for 20 minutes
    // Enable the query
    enabled: true,
    // Keep previous data while fetching new search results
    placeholderData: (previousData) => previousData,
  });
} 