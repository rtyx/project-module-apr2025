import { Box } from '@mantine/core';
import { useEffect, useRef } from 'react';
import { ArtworkMasonry } from './artwork-masonry';
import { ArtworkTable } from './artwork-table';
import { IIIFViewerProvider } from './iiif-viewer-provider';
import { Artwork } from '@/app/lib/types';

interface ArtworkInfiniteListProps {
  artworks: Artwork[];
  viewType: 'grid' | 'table';
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
}

export function ArtworkInfiniteList({ 
  artworks, 
  viewType, 
  hasNextPage, 
  isFetchingNextPage, 
  onLoadMore 
}: ArtworkInfiniteListProps) {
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
    <IIIFViewerProvider>
      <div>
        {viewType === 'grid' ? (
          <Box>
            <ArtworkMasonry artworks={artworks} />
            {hasNextPage && (
              <Box 
                ref={sentinelRef} 
                h={20} 
                style={{ visibility: 'hidden' }}
              />
            )}
          </Box>
        ) : (
          <ArtworkTable artworks={artworks} />
        )}
      </div>
    </IIIFViewerProvider>
  );
}
