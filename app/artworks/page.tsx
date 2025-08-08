'use client';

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
import { ArtworkList } from '@/app/ui/artworks/artwork-list';
import { ArtworkPagination } from '@/app/ui/artworks/artwork-pagination';
import { ViewSelector } from '@/app/ui/artworks/view-selector';
import { PageSizeSelector } from '@/app/ui/artworks/page-size-selector';
import { ArtworkTableSkeleton } from '@/app/ui/artworks/artwork-table-skeleton';
import { ArtworkGridSkeleton } from '@/app/ui/artworks/artwork-grid-skeleton';
import { FiltersGroup } from '@/app/ui/artworks/filters-group';
import { useArtworksSearch } from '@/app/ui/artworks/use-artworks-search';

export default function Page() {
  const {
    loading,
    artworks,
    total,
    page,
    pageSize,
    viewType,
    from,
    to,
    setPage,
    setPageSize,
    setViewType,
    handleFilterReset,
  } = useArtworksSearch();

  return (
    <Container>
      <Box>
        <Group justify="space-between" mb="xl">
          <Box>
            <Title>{total} Resultate</Title>
            <Text>Zeige {from}-{to}</Text>
          </Box>
          <Group>
            <ViewSelector value={viewType} onChange={(value) => setViewType(value)} />
          </Group>
        </Group>
        <FiltersGroup />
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
          <PageSizeSelector pageSize={pageSize} onChange={(value) => setPageSize(value)} />
        </Box>
      </Group>
      <Space h={12} />
    </Container>
  );
} 