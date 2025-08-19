'use client';

import { useState, useCallback } from 'react';
import { usePersonsInfinite } from '@/app/lib/hooks/use-persons-infinite';

interface PersonsSearchParams {
  search?: string;
}

export function usePersonsInfiniteSearch() {
  const [viewType, setViewType] = useState<'table' | 'grid'>('table');
  const [pageSize, setPageSize] = useState(20);
  
  // Filter states
  const [search, setSearch] = useState('');

  const searchParams: PersonsSearchParams = {};
  if (search) searchParams.search = search;

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error
  } = usePersonsInfinite({
    pageSize,
    search: searchParams.search,
  });

  const persons = data?.pages.flatMap(page => page.data) || [];
  const total = data?.pages[0]?.pagination?.total || 0;

  const handleFilterReset = useCallback(() => {
    setSearch('');
  }, []);

  return {
    // Data
    loading: isLoading,
    persons,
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
