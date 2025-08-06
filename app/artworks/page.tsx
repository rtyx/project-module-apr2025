'use client';

import { useState, useEffect } from 'react';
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
import { useSearchParams, useRouter } from 'next/navigation';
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
import { Artwork } from '@prisma/client';

export default function Page() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // State
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [viewType, setViewType] = useState<'grid' | 'table'>('grid');
  const [search, setSearch] = useState('');
  const [artist, setArtist] = useState('');
  const [fromYear, setFromYear] = useState<number | null>(null);
  const [toYear, setToYear] = useState<number | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [withImages, setWithImages] = useState(false);

  // Calculate pagination
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  // Fetch artworks
  useEffect(() => {
    const fetchArtworks = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('pageSize', String(pageSize));
        if (search) params.set('search', search);
        if (artist) params.set('artist', artist);
        if (fromYear) params.set('fromYear', String(fromYear));
        if (toYear) params.set('toYear', String(toYear));
        if (categories.length > 0) params.set('categories', categories.join(','));
        if (keywords.length > 0) params.set('keywords', keywords.join(','));
        if (withImages) params.set('withImages', 'true');

        const response = await fetch(`/api/artworks?${params.toString()}`);
        const data = await response.json();
        
        setArtworks(data.data || []);
        setTotal(data.pagination?.total || 0);
      } catch (error) {
        console.error('Error fetching artworks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchArtworks();
  }, [page, pageSize, search, artist, fromYear, toYear, categories, keywords, withImages]);

  // Handle year range change
  const handleYearRangeChange = (dates: [Date | null, Date | null]) => {
    setFromYear(dates[0]?.getFullYear() || null);
    setToYear(dates[1]?.getFullYear() || null);
  };

  // Handle filter reset
  const handleFilterReset = () => {
    setSearch('');
    setArtist('');
    setFromYear(null);
    setToYear(null);
    setCategories([]);
    setKeywords([]);
    setWithImages(false);
    setPage(1);
  };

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
      {artworks.length === 0 && !loading && (
        <Center h={300}>
          <Stack>
            Keine Resultate gefunden
            <Button onClick={handleFilterReset}>
              Filter zurücksetzen
            </Button>
          </Stack>
        </Center>
      )}
      {artworks.length === 0 && loading && (
        viewType === 'table' ? <ArtworkTableSkeleton></ArtworkTableSkeleton> :
          <ArtworkGridSkeleton></ArtworkGridSkeleton>
      )}
      {artworks.length > 0 && (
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