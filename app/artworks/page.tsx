'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  Container, 
  Box, 
  Group, 
  Title, 
  Text, 
  Space, 
  Divider, 
  Center, 
  Stack, 
  Button 
} from '@mantine/core';
import { useQueryState } from 'next-usequerystate';
import { ArtworkList } from '@/app/ui/artworks/artwork-list';
import { ArtworkPagination } from '@/app/ui/artworks/artwork-pagination';
import { ImageFilter } from '@/app/ui/artworks/image-filter';
import { ViewSelector } from '@/app/ui/artworks/view-selector';
import { SearchInput } from '@/app/ui/artworks/search-input';
import { ArtistFilter } from '@/app/ui/artworks/artist-filter';
import { YearRangeFilter } from '@/app/ui/artworks/year-range-filter';
import { CategoryFilter } from '@/app/ui/artworks/category-filter';
import { KeywordFilter } from '@/app/ui/artworks/keyword-filter';
import { PageSizeSelector } from '@/app/ui/artworks/page-size-selector';
import { ArtworkTableSkeleton } from '@/app/ui/artworks/artwork-table-skeleton';
import { ArtworkGridSkeleton } from '@/app/ui/artworks/artwork-grid-skeleton';

export default function Page() {
  const [loading, setLoading] = useState(false);
  const [artworks, setArtworks] = useState([]);
  const [total, setTotal] = useState(0);
  const [lastSearchParams, setLastSearchParams] = useState<string>('');

  // URL state management with next-usequerystate
  const [page, setPage] = useQueryState('page', { 
    defaultValue: 1, 
    parse: (value) => parseInt(value, 10) || 1 
  });
  const [pageSize, setPageSize] = useQueryState('pageSize', { 
    defaultValue: 12, 
    parse: (value) => parseInt(value, 10) || 12 
  });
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
  const [viewType, setViewType] = useQueryState('view', { 
    defaultValue: 'table' as 'grid' | 'table'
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

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  const handleSearch = () => {
    if (loading) return;
    
    const queryParams = new URLSearchParams();
    if (page) queryParams.set('page', page.toString());
    if (pageSize) queryParams.set('pageSize', pageSize.toString());
    if (search) queryParams.set('search', search);
    if (fromYear) queryParams.set('from', fromYear.toString());
    if (toYear) queryParams.set('to', toYear.toString());
    if (withImages) queryParams.set('withImages', 'true');
    if (viewType) queryParams.set('view', viewType);
    if (artist) queryParams.set('artist', artist);
    if (categories && categories.length > 0) queryParams.set('categories', categories.join(','));
    if (keywords && keywords.length > 0) queryParams.set('keywords', keywords.join(','));
    queryParams.set('imgSize', '400');
    
    const currentParams = queryParams.toString();
    
    // Prevent duplicate API calls
    if (currentParams === lastSearchParams) {
      return;
    }
    
    setLastSearchParams(currentParams);
    setLoading(true);
    
    const fetchUrl = `/api/artworks?${currentParams}`;

    fetch(fetchUrl)
      .then((response) => response.json())
      .then(({ artworks, total }) => {
        setArtworks(artworks || []);
        setTotal(total || 0);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching artworks:', error);
        setArtworks([]);
        setTotal(0);
        setLoading(false);
      });
  };

  const handleYearRangeChange = useCallback((value: [Date | null, Date | null]) => {
    const [fromDate, toDate] = value;
    setFromYear(fromDate ? fromDate.getFullYear() : undefined);
    setToYear(toDate ? toDate.getFullYear() : undefined);
  }, []);

  const handleFilterReset = useCallback(() => {
    setSearch('');
    setFromYear(undefined);
    setToYear(undefined);
    setWithImages(false);
    setViewType('table');
    setArtist('');
    setCategories([]);
    setKeywords([]);
    setPage(1);
  }, [setSearch, setFromYear, setToYear, setWithImages, setViewType, setArtist, setCategories, setKeywords, setPage]);

  // Fetch data when any filter changes with intelligent debouncing
  useEffect(() => {
    // Skip initial load to prevent double API calls
    if (lastSearchParams === '') {
      handleSearch();
      return;
    }
    
    const timeoutId = setTimeout(() => {
      handleSearch();
    }, 500); // Increased debounce time for better performance

    return () => clearTimeout(timeoutId);
  }, [page, pageSize, search, fromYear, toYear, withImages, viewType, artist, categories, keywords]);

  return (
    <Container>
      <Box>
        <form action="" onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
        }}>
          <Group justify="space-between" mb="xl">
            <Box>
              <Title>{total} Resultate</Title>
              <Text>Zeige {from}-{to}</Text>
            </Box>
            <Group>
              <ViewSelector value={viewType} onChange={(value) => setViewType(value)} />
            </Group>
          </Group>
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
            <KeywordFilter value={keywords || []} onChange={useCallback((value) => setKeywords(value), [setKeywords])}></KeywordFilter>
            <ImageFilter checked={withImages || false} onChange={useCallback((value) => setWithImages(value), [setWithImages])} />
            <Button variant="filled" type="submit">
              Suchen
            </Button>
          </Group>
        </form>
      </Box>
      <Space h={12} />
      <Divider />
      <Space h={12} />
      {(!artworks || artworks.length === 0) && !loading && (
        <Center h={300}>
          <Stack>
            Keine Resultate gefunden
            <Button onClick={handleFilterReset}>
              Filter zurücksetzen
            </Button>
          </Stack>
        </Center>
      )}
      {(!artworks || artworks.length === 0) && loading && (
        viewType === 'table' ? <ArtworkTableSkeleton></ArtworkTableSkeleton> :
          <ArtworkGridSkeleton></ArtworkGridSkeleton>
      )}
      {artworks && artworks.length > 0 && (
        <ArtworkList artworks={artworks} viewType={viewType || 'table'}></ArtworkList>
      )}
      <Space h={12} />
      <Divider />
      <Space h={12} />
      <Group justify="space-between">
        <ArtworkPagination page={page} total={total / pageSize} onPageChange={(value) => setPage(value)} />
        <Box mt="xl">
          <PageSizeSelector size={pageSize} onChange={(value) => setPageSize(value)} />
        </Box>
      </Group>
      <Space h={12} />
    </Container>
  );
} 