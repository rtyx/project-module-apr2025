'use client';

import { useCallback } from 'react';
import { Group, Button } from '@mantine/core';
import { useQueryState } from 'next-usequerystate';
import { SearchInput } from './search-input';
import { ArtistFilter } from './artist-filter';
import { YearRangeFilter } from './year-range-filter';
import { CategoryFilter } from './category-filter';
import { KeywordFilter } from './keyword-filter';
import { ImageFilter } from './image-filter';

interface FiltersGroupProps {
  onSearch?: () => void;
  // Year range state
  fromYear?: number | null;
  toYear?: number | null;
  onYearRangeChange?: (fromYear: number | null, toYear: number | null) => void;
  // Search state
  search?: string;
  onSearchChange?: (search: string) => void;
  // Artist state
  artist?: string;
  onArtistChange?: (artist: string) => void;
  // Other filter states
  categories?: string[];
  onCategoriesChange?: (categories: string[]) => void;
  keywords?: string[];
  onKeywordsChange?: (keywords: string[]) => void;
  withImages?: boolean;
  onWithImagesChange?: (withImages: boolean) => void;
}

export function FiltersGroup({ 
  onSearch,
  fromYear,
  toYear,
  onYearRangeChange,
  search,
  onSearchChange,
  artist,
  onArtistChange,
  categories,
  onCategoriesChange,
  keywords,
  onKeywordsChange,
  withImages,
  onWithImagesChange
}: FiltersGroupProps) {
  const handleYearRangeChange = useCallback((value: [Date | null, Date | null]) => {
    const [fromDate, toDate] = value;
    if (onYearRangeChange) {
      onYearRangeChange(
        fromDate ? fromDate.getFullYear() : null,
        toDate ? toDate.getFullYear() : null
      );
    }
  }, [onYearRangeChange]);

  const handleSearch = useCallback(() => {
    if (onSearch) {
      onSearch();
    }
  }, [onSearch]);

  return (
    <form action="" onSubmit={(event) => {
      event.preventDefault();
      handleSearch();
    }}>
      <Group preventGrowOverflow={false} justify="space-between" grow>
        <SearchInput 
          value={search || ''} 
          onChange={onSearchChange || (() => {})} 
        />
        <ArtistFilter 
          value={artist || ''} 
          onChange={onArtistChange || (() => {})} 
        />
        <YearRangeFilter
          value={[
            fromYear ? new Date(fromYear, 0, 1) : null,
            toYear ? new Date(toYear, 11, 31) : null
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
        <ImageFilter 
          checked={withImages || false} 
          onChange={onWithImagesChange || (() => {})} 
        />
        <Button variant="filled" type="submit">
          Suchen
        </Button>
      </Group>
    </form>
  );
} 