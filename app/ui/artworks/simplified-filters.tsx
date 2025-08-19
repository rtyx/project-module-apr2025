'use client';

import { useCallback } from 'react';
import { Group } from '@mantine/core';
import { SearchInput } from './search-input';

interface SimplifiedFiltersProps {
  onSearch?: () => void;
  // Search state
  search?: string;
  onSearchChange?: (search: string) => void;
  // Exploratory mode state
  isExploratoryMode?: boolean;
}

export function SimplifiedFilters({
  onSearch,
  search,
  onSearchChange,
  isExploratoryMode = false,
}: SimplifiedFiltersProps) {
  const handleSearch = useCallback(() => {
    if (onSearch) {
      onSearch();
    }
  }, [onSearch]);

  return (
    <form
      action=""
      onSubmit={event => {
        event.preventDefault();
        handleSearch();
      }}
    >
      <Group preventGrowOverflow={false} justify="space-between" grow>
        <SearchInput
          value={search || ''}
          onChange={onSearchChange || (() => {})}
          isExploratoryMode={isExploratoryMode}
        />
      </Group>
    </form>
  );
}
