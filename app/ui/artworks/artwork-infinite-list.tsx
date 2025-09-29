import { Box } from '@mantine/core';
import { ArtworkCardArtwork } from './artwork-card';
import { ArtworkMasonry } from './artwork-masonry';
import { ArtworkTable } from './artwork-table';
import { IIIFViewerProvider } from './iiif-viewer-provider';
import { useIntersectionLoadMore } from '../shared/use-intersection-load-more';

interface ArtworkInfiniteListProps {
  readonly artworks: ArtworkCardArtwork[];
  readonly viewType: 'grid' | 'table';
  readonly hasNextPage: boolean;
  readonly isFetchingNextPage: boolean;
  readonly onLoadMore: () => void;
}

export function ArtworkInfiniteList({
  artworks,
  viewType,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: ArtworkInfiniteListProps) {
  const { sentinelRef } = useIntersectionLoadMore({
    enabled: hasNextPage && !isFetchingNextPage,
    onIntersect: onLoadMore,
  });

  return (
    <IIIFViewerProvider>
      <div data-testid="artwork-infinite-list">
        {viewType === 'grid' ? (
          <Box>
            <ArtworkMasonry artworks={artworks} />
            {hasNextPage && <Box ref={sentinelRef} h={20} style={{ visibility: 'hidden' }} />}
          </Box>
        ) : (
          <ArtworkTable artworks={artworks} />
        )}
      </div>
    </IIIFViewerProvider>
  );
}
