'use client';

import { usePersonsInfinite } from '@/app/lib/hooks/use-persons-infinite';
import { parseAsString, useQueryState } from 'next-usequerystate';

export function usePersonsInfiniteSearch() {
  const [viewType, setViewType] = useQueryState(
    'view',
    parseAsString.withDefault('table')
  );
  const [pageSize, setPageSize] = useQueryState(
    'pageSize',
    parseAsString.withDefault('20')
  );

  // Filter states - use URL state management like artworks page
  const [search, setSearch] = useQueryState(
    'search',
    parseAsString.withDefault('').withOptions({
      throttleMs: 800,
    })
  );

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
  } = usePersonsInfinite({
    pageSize: parseInt(pageSize || '20'),
    search: search || undefined,
  });

  const persons = data?.pages.flatMap(page => page.data) || [];
  const total = data?.pages[0]?.pagination?.total || 0;

  const handleFilterReset = () => {
    setSearch(null);
    setViewType(null);
    setPageSize(null);
  };

  return {
    // Data
    loading: isLoading,
    persons,
    total,
    hasNextPage,
    isFetchingNextPage,
    pageSize: parseInt(pageSize || '20'),
    viewType: viewType as 'table' | 'grid',

    // Filter states
    search: search || '',

    // Actions
    setPageSize: (value: number) => setPageSize(value.toString()),
    setViewType: (value: 'table' | 'grid') => setViewType(value),
    handleFilterReset,
    fetchNextPage,

    // Filter actions
    setSearch: (value: string) => setSearch(value === '' ? null : value),
  };
}
