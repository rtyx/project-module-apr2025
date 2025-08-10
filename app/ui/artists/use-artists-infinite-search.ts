'use client';

import { useState, useCallback } from 'react';
import { useArtistsInfinite } from '@/app/lib/hooks/use-artists-infinite';

interface ArtistsSearchParams {
  search?: string;
}

export function useArtistsInfiniteSearch() {
  const [viewType, setViewType] = useState<'table' | 'grid'>('table');
  const [pageSize, setPageSize] = useState(20);
  
  // Filter states
  const [search, setSearch] = useState('');

  const searchParams: ArtistsSearchParams = {};
  if (search) searchParams.search = search;

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error
  } = useArtistsInfinite({
    pageSize,
    search: searchParams.search,
  });

  const artists = data?.pages.flatMap(page => page.data) || [];
  const total = data?.pages[0]?.pagination?.total || 0;

  const handleFilterReset = useCallback(() => {
    setSearch('');
  }, []);

  return {
    // Data
    loading: isLoading,
    artists,
    total,
    hasNextPage,
    isFetchingNextPage,
    pageSize,
    viewType,
    
    // Filter states
    search,
    
    // Actions
    setPageSize,
    setViewType,
    handleFilterReset,
    fetchNextPage,
    
    // Filter actions
    setSearch,
  };
}
