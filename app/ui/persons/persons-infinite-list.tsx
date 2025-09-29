'use client';

import type { Person } from '@/app/types/person';
import { Box, Center, Loader, Text } from '@mantine/core';
import { useIntersectionLoadMore } from '../shared/use-intersection-load-more';
import { PersonsGrid } from './persons-grid';
import { PersonsTable } from './table';

interface PersonsInfiniteListProps {
  readonly persons: Person[];
  readonly viewType: 'table' | 'grid';
  readonly hasNextPage: boolean;
  readonly isFetchingNextPage: boolean;
  readonly onLoadMore: () => void;
}

export function PersonsInfiniteList({
  persons,
  viewType,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: PersonsInfiniteListProps) {
  const { sentinelRef } = useIntersectionLoadMore({
    enabled: hasNextPage && !isFetchingNextPage,
    onIntersect: onLoadMore,
  });

  return (
    <div data-testid="persons-infinite-list">
      {viewType === 'table' ? (
        <Box>
          <PersonsTable persons={persons} />
          {hasNextPage && <Box ref={sentinelRef} h={20} style={{ visibility: 'hidden' }} />}
          {isFetchingNextPage && (
            <Center mt="xl" mb="xl">
              <Box ta="center">
                <Loader size="sm" />
                <Text size="sm" c="dimmed" mt="xs">
                  Lade mehr Künstler...
                </Text>
              </Box>
            </Center>
          )}
        </Box>
      ) : (
        <Box>
          <PersonsGrid persons={persons} />
          {hasNextPage && <Box ref={sentinelRef} h={20} style={{ visibility: 'hidden' }} />}
          {isFetchingNextPage && (
            <Center mt="xl" mb="xl">
              <Box ta="center">
                <Loader size="sm" />
                <Text size="sm" c="dimmed" mt="xs">
                  Lade mehr Künstler...
                </Text>
              </Box>
            </Center>
          )}
        </Box>
      )}
    </div>
  );
}
