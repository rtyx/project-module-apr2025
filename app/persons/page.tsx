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
import { PersonsTable } from '@/app/ui/persons/table';
import { ViewSelector } from '@/app/ui/artworks/view-selector';
import { PersonsTableSkeleton } from '@/app/ui/persons/persons-table-skeleton';
import { PersonsMasonrySkeleton } from '@/app/ui/persons/persons-masonry-skeleton';
import { PersonsFilters } from '@/app/ui/persons/persons-filters';
import { PersonsFiltersModal } from '@/app/ui/persons/persons-filters-modal';
import { PersonsInfiniteList } from '@/app/ui/persons/persons-infinite-list';
import { usePersonsInfiniteSearch } from '@/app/ui/persons/use-persons-infinite-search';

export default function Page() {
  const {
    loading,
    persons,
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

  } = usePersonsInfiniteSearch();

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
            <PersonsFiltersModal />
            <ViewSelector value={viewType} onChange={(value) => setViewType(value)} />
          </Group>
        </Group>
        <PersonsFilters 
          search={search}
          onSearchChange={setSearch}
          isExploratoryMode={!search}
        />
      </Box>
      <Space h={12} />
      {(!persons || persons.length === 0) && !loading && (
        <Center h={300}>
          <Stack>
            Keine Resultate gefunden
            <Button onClick={handleFilterReset}>
              Filter zurücksetzen
            </Button>
          </Stack>
        </Center>
      )}
      {(!persons || persons.length === 0) && loading && (
        viewType === 'table' ? <PersonsTableSkeleton></PersonsTableSkeleton> :
          <PersonsMasonrySkeleton></PersonsMasonrySkeleton>
      )}
      {persons && persons.length > 0 && (
        <PersonsInfiniteList 
          persons={persons} 
          viewType={viewType || 'table'} 
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          onLoadMore={fetchNextPage}
          />
      )}
    </Box>
  );
}
