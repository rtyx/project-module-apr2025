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
import { ArtistsTable } from '@/app/ui/artists/table';
import { ViewSelector } from '@/app/ui/artworks/view-selector';
import { ArtistsTableSkeleton } from '@/app/ui/artists/artists-table-skeleton';
import { ArtistsMasonrySkeleton } from '@/app/ui/artists/artists-masonry-skeleton';
import { ArtistsFilters } from '@/app/ui/artists/artists-filters';
import { ArtistsFiltersModal } from '@/app/ui/artists/artists-filters-modal';
import { ArtistsInfiniteList } from '@/app/ui/artists/artists-infinite-list';
import { useArtistsInfiniteSearch } from '@/app/ui/artists/use-artists-infinite-search';

export default function Page() {
  const {
    loading,
    artists,
    total,
    hasNextPage,
    isFetchingNextPage,
    pageSize,
    viewType,
    // Filter states
    search,

    // Actions
    setPageSize,
    setViewType,
    handleFilterReset,
    fetchNextPage,
    // Filter actions
    setSearch,

  } = useArtistsInfiniteSearch();

  return (
    <Box>
      <Box>
        <Group justify="space-between" mb="xl">
          <Box>
            {!search ? null : (
              <Title>{total} Resultate</Title>
            )}
          </Box>
          <Group>
            <ArtistsFiltersModal />
            <ViewSelector value={viewType} onChange={(value) => setViewType(value)} />
          </Group>
        </Group>
        <ArtistsFilters 
          search={search}
          onSearchChange={setSearch}
          isExploratoryMode={!search}
        />
      </Box>
      <Space h={12} />
      {(!artists || artists.length === 0) && !loading && (
        <Center h={300}>
          <Stack>
            Keine Resultate gefunden
            <Button onClick={handleFilterReset}>
              Filter zurücksetzen
            </Button>
          </Stack>
        </Center>
      )}
      {(!artists || artists.length === 0) && loading && (
        viewType === 'table' ? <ArtistsTableSkeleton></ArtistsTableSkeleton> :
          <ArtistsMasonrySkeleton></ArtistsMasonrySkeleton>
      )}
      {artists && artists.length > 0 && (
        <ArtistsInfiniteList 
          artists={artists} 
          viewType={viewType || 'table'} 
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          onLoadMore={fetchNextPage}
          />
      )}
    </Box>
  );
}
