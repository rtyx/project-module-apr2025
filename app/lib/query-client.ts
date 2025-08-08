import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache data for 10 minutes by default (doubled from 5 minutes)
      staleTime: 10 * 60 * 1000,
      // Keep data in cache for 20 minutes (doubled from 10 minutes)
      gcTime: 20 * 60 * 1000,
      // Retry failed requests 3 times
      retry: 3,
      // Refetch on window focus (but only if data is stale)
      refetchOnWindowFocus: true,
      // Don't refetch on mount if data is fresh
      refetchOnMount: false,
    },
  },
}); 