'use client';

import { 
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
import { ArtworkInfiniteList } from '@/app/ui/artworks/artwork-infinite-list';
import { ViewSelector } from '@/app/ui/artworks/view-selector';
import { ArtworkTableSkeleton } from '@/app/ui/artworks/artwork-table-skeleton';
import { ArtworkMasonrySkeleton } from '@/app/ui/artworks/artwork-masonry-skeleton';
import { SimplifiedFilters } from '@/app/ui/artworks/simplified-filters';
import { FiltersModal } from '@/app/ui/artworks/filters-modal';
import { useArtworksInfiniteSearch } from '@/app/ui/artworks/use-artworks-infinite-search';

export default function Page() {
  const {
    loading,
    artworks,
    total,
    hasNextPage,
    isFetchingNextPage,
    pageSize,
    viewType,
    // Filter states
    search,
    fromYear,
    toYear,
    artist,
    categories,
    keywords,

    // Actions
    setPageSize,
    setViewType,
    handleFilterReset,
    fetchNextPage,
    // Filter actions
    setSearch,
    setFromYear,
    setToYear,
    setArtist,
    setCategories,
    setKeywords,

  } = useArtworksInfiniteSearch();

  const handleYearRangeChange = (fromYear: number | null, toYear: number | null) => {
    setFromYear(fromYear);
    setToYear(toYear);
  };

  return (
    <Box>
      <Box>
        <Group justify="space-between" mb="xl">
          <Box>
            {(!search && !fromYear && !toYear && !artist && categories.length === 0 && keywords.length === 0) ? null : (
              <Title>{total} Resultate</Title>
            )}
          </Box>
          <Group>
            <FiltersModal
              fromYear={fromYear}
              toYear={toYear}
              onYearRangeChange={handleYearRangeChange}
              artist={artist}
              onArtistChange={setArtist}
              categories={categories}
              onCategoriesChange={setCategories}
              keywords={keywords}
              onKeywordsChange={setKeywords}
            />
            <ViewSelector value={viewType} onChange={(value) => setViewType(value)} />
          </Group>
        </Group>
        <SimplifiedFilters 
          search={search}
          onSearchChange={setSearch}
          isExploratoryMode={!search && !fromYear && !toYear && !artist && categories.length === 0 && keywords.length === 0}
        />
      </Box>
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
          <ArtworkMasonrySkeleton></ArtworkMasonrySkeleton>
      )}
      {artworks && artworks.length > 0 && (
        <ArtworkInfiniteList 
          artworks={artworks} 
          viewType={viewType || 'grid'} 
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          onLoadMore={fetchNextPage}
          />
      )}
    </Box>
  );
} 