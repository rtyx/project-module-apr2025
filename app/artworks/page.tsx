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
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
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
import { useDebouncedValue } from '@mantine/hooks';

export default function Page() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const pageParam = searchParams.get('page');
  const pageSizeParam = searchParams.get('pageSize');
  const searchParam = searchParams.get('search');
  const fromParam = searchParams.get('from');
  const toParam = searchParams.get('to');
  const withImagesParam = searchParams.get('withImages');
  const viewParam = searchParams.get('view') as 'grid' | 'table';
  const artistParam = searchParams.get('artist');
  const categoriesParam = searchParams.get('categories');
  const keywordsParam = searchParams.get('keywords');

  const [loading, setLoading] = useState(false);
  const [artworks, setArtworks] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<number>(pageParam ? parseInt(pageParam, 10) : 1);
  const [pageSize, setPageSize] = useState<number>(pageSizeParam ? parseInt(pageSizeParam, 10) : 12);
  const [search, setSearch] = useState<string>(searchParam || '');
  const [fromYear, setFromYear] = useState<number | undefined>(fromParam ? parseInt(fromParam, 10) : undefined);
  const [toYear, setToYear] = useState<number | undefined>(toParam ? parseInt(toParam, 10) : undefined);
  const [withImages, setWithImages] = useState<boolean>(withImagesParam === 'true');
  const [viewType, setViewType] = useState<'grid' | 'table'>(viewParam || 'table');
  const [artist, setArtist] = useState<string | undefined>(artistParam || '');
  const [categories, setCategories] = useState<string[]>(categoriesParam ? categoriesParam.split(',') : []);
  const [keywords, setKeywords] = useState<string[]>(keywordsParam ? keywordsParam.split(',') : []);

  const [debouncedSearch] = useDebouncedValue(search, 300);
  const [debouncedArtist] = useDebouncedValue(artist, 500);
  const [debouncedCategories] = useDebouncedValue(categories, 1000);
  const [debouncedKeywords] = useDebouncedValue(keywords, 1000);
  const [debouncedToYear] = useDebouncedValue(toYear, 1000);
  const [debouncedFromYear] = useDebouncedValue(fromYear, 1000);

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  const createQueryParams = useCallback(() => {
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
    return queryParams;
  }, [page, pageSize, search, fromYear, toYear, withImages, viewType, artist, categories, keywords]);

  const handleSearch = () => {
    if (loading) return;
    setLoading(true);
    const queryParams = createQueryParams();
    queryParams.set('imgSize', '400');
    const fetchUrl = `/api/artworks?${queryParams.toString()}`;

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

  const handleYearRangeChange = (value: [Date | null, Date | null]) => {
    const [fromDate, toDate] = value;
    setFromYear(fromDate ? fromDate.getFullYear() : undefined);
    setToYear(toDate ? toDate.getFullYear() : undefined);
  };

  const handleFilterReset = () => {
    setSearch('');
    setFromYear(undefined);
    setToYear(undefined);
    setWithImages(false);
    setViewType('table');
    setArtist('');
    setCategories([]);
    setKeywords([]);
    setPage(1);
  };

  useEffect(() => {
    setPage(pageParam ? parseInt(pageParam, 10) : 1);
    setPageSize(pageSizeParam ? parseInt(pageSizeParam, 10) : 12);
    setSearch(searchParam || '');
    setFromYear(fromParam ? parseInt(fromParam, 10) : undefined);
    setToYear(toParam ? parseInt(toParam, 10) : undefined);
    setWithImages(withImagesParam === 'true');
    setViewType(viewParam || 'table');
    setArtist(artistParam || '');
    setCategories(categoriesParam ? categoriesParam.split(',') : []);
    setKeywords(keywordsParam ? keywordsParam.split(',') : []);
  }, [pageParam,
    pageSizeParam,
    searchParam,
    fromParam,
    toParam,
    withImagesParam,
    viewParam,
    artistParam,
    categoriesParam,
    keywordsParam]);

  useEffect(() => {
    handleSearch();
  }, [page, pageSize, debouncedSearch, debouncedFromYear, debouncedToYear, withImages, viewType, debouncedArtist, debouncedCategories, debouncedKeywords, createQueryParams]);

  useEffect(() => {
    router.push(`${pathname}?${createQueryParams().toString()}`);
  }, [page, pageSize, debouncedSearch, debouncedFromYear, debouncedToYear, withImages, viewType, debouncedArtist, debouncedCategories, debouncedKeywords, createQueryParams, router, pathname]);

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
            <SearchInput value={search} onChange={(value) => setSearch(value)} />
            <ArtistFilter value={artist} onChange={(value) => setArtist(value)} />
            <YearRangeFilter
              value={[
                fromYear ? new Date(fromYear, 0, 1) : null,
                toYear ? new Date(toYear, 11, 31) : null
              ]}
              onChange={handleYearRangeChange}
            />
            <CategoryFilter value={categories} onChange={(value) => setCategories(value)} />
            <KeywordFilter value={keywords} onChange={(value) => setKeywords(value)}></KeywordFilter>
            <ImageFilter checked={withImages} onChange={(value) => setWithImages(value)} />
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
        <ArtworkList artworks={artworks} viewType={viewType}></ArtworkList>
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