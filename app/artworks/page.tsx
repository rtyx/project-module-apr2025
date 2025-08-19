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
  Button,
} from '@mantine/core';
import { ArtworkInfiniteList } from '@/app/ui/artworks/artwork-infinite-list';
import { ViewSelector } from '@/app/ui/artworks/view-selector';
import { ArtworkTableSkeleton } from '@/app/ui/artworks/artwork-table-skeleton';
import { ArtworkMasonrySkeleton } from '@/app/ui/artworks/artwork-masonry-skeleton';

import { FiltersModal } from '@/app/ui/artworks/filters-modal';
import { SearchChip } from '@/app/ui/artworks/search-chip';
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
    person,
    categories,
    keywords,
    artisticMovements,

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
    setArtisticMovements,
  } = useArtworksInfiniteSearch();

  const handleYearRangeChange = (
    fromYear: number | null,
    toYear: number | null
  ) => {
    setFromYear(fromYear);
    setToYear(toYear);
  };

  return (
    <Box>
      {/* Sticky Header with Search Chip, Filters, and View Selector */}
      <Box
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          padding: '8px 8px',
        }}
      >
        <Group justify="space-between">
          <Box>
            {search && (
              <SearchChip
                searchTerm={search}
                resultCount={total}
                onClear={() => setSearch('')}
              />
            )}
          </Box>
          <Group>
            <FiltersModal
              fromYear={fromYear}
              toYear={toYear}
              onYearRangeChange={handleYearRangeChange}
              person={person}
              onArtistChange={setArtist}
              categories={categories}
              onCategoriesChange={setCategories}
              keywords={keywords}
              onKeywordsChange={setKeywords}
              artisticMovements={artisticMovements}
              onArtisticMovementsChange={setArtisticMovements}
            />
            <ViewSelector
              value={viewType}
              onChange={value => setViewType(value)}
            />
          </Group>
        </Group>
      </Box>

      {(!artworks || artworks.length === 0) && !loading && (
        <Center h={300}>
          <Stack>
            Keine Resultate gefunden
            <Button onClick={handleFilterReset}>Filter zurücksetzen</Button>
          </Stack>
        </Center>
      )}
      {(!artworks || artworks.length === 0) &&
        loading &&
        (viewType === 'table' ? (
          <ArtworkTableSkeleton></ArtworkTableSkeleton>
        ) : (
          <ArtworkMasonrySkeleton></ArtworkMasonrySkeleton>
        ))}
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
