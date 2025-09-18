/**
 * @fileoverview React Query client configuration
 *
 * Global QueryClient instance with optimized caching and retry settings.
 * Configured for museum collection data with appropriate cache times.
 *
 * @module lib/query-client
 */

import { QueryClient } from '@tanstack/react-query';

/**
 * Global React Query client instance with museum-optimized configuration.
 *
 * Cache Configuration:
 * - 10 minute stale time (data is considered fresh)
 * - 20 minute garbage collection time (data kept in memory)
 * - 3 retry attempts for failed requests
 * - Refetch on window focus only when data is stale
 * - No refetch on mount if data is fresh
 *
 * This configuration balances performance with data freshness for
 * relatively static museum collection data.
 *
 * @example
 * ```tsx
 * import { queryClient } from '@/app/lib/query-client';
 *
 * // Use in React Query Provider
 * <QueryClientProvider client={queryClient}>
 *   <App />
 * </QueryClientProvider>
 *
 * // Or use directly in server components
 * await queryClient.fetchQuery({
 *   queryKey: ['artworks', { search: 'picasso' }],
 *   queryFn: () => fetchArtworks({ search: 'picasso' })
 * });
 * ```
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache data for 10 minutes by default
      staleTime: 10 * 60 * 1000,
      // Keep data in cache for 20 minutes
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
