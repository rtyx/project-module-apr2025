import { buildApiUrl, getSafeLocale } from '@/app/lib/utils/api-url';
import { useQuery } from '@tanstack/react-query';

// Hook for categories
export function useCategories(locale: string = 'de') {
  return useQuery({
    queryKey: ['categories', locale],
    queryFn: async () => {
      const response = await fetch(
        buildApiUrl('categories', getSafeLocale(locale))
      );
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
export function useKeywords(locale: string = 'de') {
  return useQuery({
    queryKey: ['keywords', locale],
    queryFn: async () => {
      const response = await fetch(
        buildApiUrl('keywords', getSafeLocale(locale))
      );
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
export function useMovements(locale: string = 'de') {
  return useQuery({
    queryKey: ['movements', locale],
    queryFn: async () => {
      const response = await fetch(
        buildApiUrl('movements', getSafeLocale(locale))
      );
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

// Hook for persons with search (lightweight for autocomplete)
export function usePersons(
  search: string = '',
  page: number = 1,
  locale: string = 'de'
) {
  return useQuery({
    queryKey: ['persons', search, page, locale],
    queryFn: async () => {
      const searchParams = new URLSearchParams();

      if (search) {
        searchParams.set('q', search);
      }
      searchParams.set('limit', '100'); // Get more results for autocomplete

      // Use the lightweight search endpoint for autocomplete
      const response = await fetch(
        buildApiUrl(
          `persons/search?${searchParams.toString()}`,
          getSafeLocale(locale)
        )
      );
      if (!response.ok) {
        throw new Error('Failed to fetch persons');
      }
      return response.json();
    },
    // Cache configuration
    staleTime: search ? 2 * 60 * 1000 : 10 * 60 * 1000, // Shorter cache for search results
    gcTime: 20 * 60 * 1000, // Keep in cache for 20 minutes
    // Enable the query
    enabled: true,
    // Keep previous data while fetching new search results
    placeholderData: previousData => previousData,
  });
}

// Hook for getting a specific person by ID
export function usePerson(id: number | null, locale: string = 'de') {
  return useQuery({
    queryKey: ['person', id, locale],
    queryFn: async () => {
      if (!id) return null;
      const response = await fetch(
        buildApiUrl(`persons/${id}`, getSafeLocale(locale))
      );
      if (!response.ok) {
        throw new Error('Failed to fetch person');
      }
      const result = await response.json();
      return result.data;
    },
    // Only fetch when we have an ID
    enabled: !!id,
    // Cache person details for 10 minutes
    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
  });
}

// Hook for getting person name by ID (lightweight)
export function usePersonName(id: number | null, locale: string = 'de') {
  return useQuery({
    queryKey: ['person-name', id, locale],
    queryFn: async () => {
      if (!id) return null;
      // Use the lightweight person name endpoint
      const response = await fetch(
        buildApiUrl(`persons/${id}/name`, getSafeLocale(locale))
      );
      if (!response.ok) {
        throw new Error('Failed to fetch person name');
      }
      const result = await response.json();
      return result.data?.name || null;
    },
    // Only fetch when we have an ID
    enabled: !!id,
    // Cache person name for 10 minutes
    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
  });
}

// Hook for provenance statuses
export function useProvenanceStatuses(locale: string = 'de') {
  return useQuery({
    queryKey: ['provenance-statuses', locale],
    queryFn: async () => {
      const response = await fetch(
        buildApiUrl('provenance-statuses', getSafeLocale(locale))
      );
      if (!response.ok) {
        throw new Error('Failed to fetch provenance statuses');
      }
      return response.json();
    },
    // Cache provenance statuses for 60 minutes since they rarely change
    staleTime: 60 * 60 * 1000,
    gcTime: 120 * 60 * 1000, // Keep in cache for 2 hours
  });
}
