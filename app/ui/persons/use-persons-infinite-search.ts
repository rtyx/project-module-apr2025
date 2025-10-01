'use client';

import { usePersonsInfinite } from '@/app/lib/hooks/use-persons-infinite';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';
import { Person } from '../../types/person';

export function usePersonsInfiniteSearch() {
  const [filters, setFilters] = useQueryStates({
    view: parseAsString.withDefault('table'),
    pageSize: parseAsInteger.withDefault(20),
    search: parseAsString.withDefault('').withOptions({ throttleMs: 800 }),
    sort: parseAsString.withDefault('last_modified_sml desc'),
  });

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error: _error,
  } = usePersonsInfinite({
    pageSize: filters.pageSize,
    search: filters.search || undefined,
    sort: filters.sort,
  });

  const persons: Person[] = data?.pages.flatMap(page => page.data) || [];
  const total: number = data?.pages?.[0]?.pagination?.total || 0;

  const handleFilterReset = () => {
    setFilters({
      view: 'table',
      pageSize: 20,
      search: '',
      sort: 'last_modified_sml desc',
    });
  };

  return {
    // Data
    loading: isLoading,
    persons,
    total,
    hasNextPage,
    isFetchingNextPage,
    pageSize: filters.pageSize,
    viewType: filters.view as 'table' | 'grid',

    // Filter states
    search: filters.search,
    sort: filters.sort,

    // Actions - much simpler with nuqs!
    setPageSize: (value: number) => void setFilters({ pageSize: value }),
    setViewType: (value: 'table' | 'grid') => void setFilters({ view: value }),
    handleFilterReset,
    fetchNextPage,

    // Filter actions
    setSearch: (value: string) => void setFilters({ search: value }),
    setSort: (value: string) => void setFilters({ sort: value }),
  };
}
