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
}

export function FiltersGroup({ onSearch }: FiltersGroupProps) {
  // URL state management with next-usequerystate
  const [search, setSearch] = useQueryState('search', { 
    defaultValue: '', 
    throttleMs: 300 
  });
  const [fromYear, setFromYear] = useQueryState('from', { 
    parse: (value: string | null) => value ? parseInt(value, 10) : undefined,
    throttleMs: 1000
  });
  const [toYear, setToYear] = useQueryState('to', { 
    parse: (value: string | null) => value ? parseInt(value, 10) : undefined,
    throttleMs: 1000
  });
  const [withImages, setWithImages] = useQueryState('withImages', { 
    parse: (value: string | null) => value === 'true',
    defaultValue: false
  });
  const [artist, setArtist] = useQueryState('artist', { 
    defaultValue: '', 
    throttleMs: 500 
  });
  const [categories, setCategories] = useQueryState('categories', { 
    parse: (value: string | null) => value ? value.split(',') : [],
    defaultValue: [] as string[],
    throttleMs: 1000
  });
  const [keywords, setKeywords] = useQueryState('keywords', { 
    parse: (value: string | null) => value ? value.split(',') : [],
    defaultValue: [] as string[],
    throttleMs: 1000
  });

  const handleYearRangeChange = useCallback((value: [Date | null, Date | null]) => {
    const [fromDate, toDate] = value;
    setFromYear(fromDate ? fromDate.getFullYear() : undefined);
    setToYear(toDate ? toDate.getFullYear() : undefined);
  }, [setFromYear, setToYear]);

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
        <SearchInput value={search || ''} onChange={useCallback((value) => setSearch(value), [setSearch])} />
        <ArtistFilter value={artist || ''} onChange={useCallback((value: string) => setArtist(value), [setArtist])} />
        <YearRangeFilter
          value={[
            fromYear ? new Date(fromYear, 0, 1) : null,
            toYear ? new Date(toYear, 11, 31) : null
          ]}
          onChange={handleYearRangeChange}
        />
        <CategoryFilter value={categories || []} onChange={useCallback((value) => setCategories(value), [setCategories])} />
        <KeywordFilter value={keywords || []} onChange={useCallback((value) => setKeywords(value), [setKeywords])} />
        <ImageFilter checked={withImages || false} onChange={useCallback((value) => setWithImages(value), [setWithImages])} />
        <Button variant="filled" type="submit">
          Suchen
        </Button>
      </Group>
    </form>
  );
} 