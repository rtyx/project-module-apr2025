'use client';

import { useCallback } from 'react';
import { Group, Button } from '@mantine/core';
import { useQueryState } from 'next-usequerystate';
import { SearchInput } from './search-input';
import { PersonFilter } from './person-filter';
import { YearRangeFilter } from './year-range-filter';
import { CategoryFilter } from './category-filter';
import { KeywordFilter } from './keyword-filter';
import { ArtisticMovementFilter } from './artistic-movement-filter';

interface FiltersGroupProps {
  onSearch?: () => void;
  // Year range state
  fromYear?: number | null;
  toYear?: number | null;
  onYearRangeChange?: (fromYear: number | null, toYear: number | null) => void;
  // Search state
  search?: string;
  onSearchChange?: (search: string) => void;
  // Person state
  person?: number | null;
  onArtistChange?: (value: number | null) => void;
  onArtistSelect?: (artistId: number | null, artistName: string) => void;
  // Other filter states
  categories?: string[];
  onCategoriesChange?: (categories: string[]) => void;
  keywords?: string[];
  onKeywordsChange?: (keywords: string[]) => void;
  artisticMovements?: string[];
  onArtisticMovementsChange?: (artisticMovements: string[]) => void;

  // Exploratory mode state
  isExploratoryMode?: boolean;
}

export function FiltersGroup({
  onSearch,
  fromYear,
  toYear,
  onYearRangeChange,
  search,
  onSearchChange,
  person,
  onArtistChange,
  onArtistSelect,
  categories,
  onCategoriesChange,
  keywords,
  onKeywordsChange,
  artisticMovements,
  onArtisticMovementsChange,
  isExploratoryMode = false,
}: FiltersGroupProps) {
  const handleYearRangeChange = useCallback(
    (value: [Date | null, Date | null]) => {
      const [fromDate, toDate] = value;
      if (onYearRangeChange) {
        onYearRangeChange(
          fromDate ? fromDate.getFullYear() : null,
          toDate ? toDate.getFullYear() : null
        );
      }
    },
    [onYearRangeChange]
  );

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
        <PersonFilter
          value={person || null}
          onChange={onArtistChange || (() => {})}
          onArtistSelect={
            onArtistSelect
              ? (artistId: number | null) => onArtistSelect(artistId, '')
              : undefined
          }
        />
        <YearRangeFilter
          value={[
            fromYear ? new Date(fromYear, 0, 1) : null,
            toYear ? new Date(toYear, 11, 31) : null,
          ]}
          onChange={handleYearRangeChange}
        />
        <CategoryFilter
          value={categories || []}
          onChange={onCategoriesChange || (() => {})}
        />
        <KeywordFilter
          value={keywords || []}
          onChange={onKeywordsChange || (() => {})}
        />
        <ArtisticMovementFilter
          value={artisticMovements || []}
          onChange={onArtisticMovementsChange || (() => {})}
        />

        <Button variant="filled" type="submit">
          Suchen
        </Button>
      </Group>
    </form>
  );
}
