'use client';

import { Box, Center, Loader, Text } from '@mantine/core';
import { useEffect, useRef } from 'react';
import { ArtistsTable } from './table';
import { ArtistsGrid } from './artists-grid';
import type { Artist } from '@/app/lib/types';

interface ArtistsInfiniteListProps {
  artists: Artist[];
  viewType: 'table' | 'grid';
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
}

export function ArtistsInfiniteList({ 
  artists, 
  viewType, 
  hasNextPage, 
  isFetchingNextPage, 
  onLoadMore 
}: ArtistsInfiniteListProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          onLoadMore();
        }
      },
      {
        rootMargin: '1000px', // Very large buffer to start loading early
        threshold: 0.1,
      }
    );

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, onLoadMore]);

  return (
    <div>
      {viewType === 'table' ? (
        <Box>
          <ArtistsTable artists={artists} />
          {hasNextPage && (
            <Box 
              ref={sentinelRef} 
              h={20} 
              style={{ visibility: 'hidden' }}
            />
          )}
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
          <ArtistsGrid artists={artists} />
          {hasNextPage && (
            <Box 
              ref={sentinelRef} 
              h={20} 
              style={{ visibility: 'hidden' }}
            />
          )}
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
