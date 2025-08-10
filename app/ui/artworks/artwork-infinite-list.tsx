import { Box, Button, Center, Stack } from '@mantine/core';
import { ArtworkMasonry } from './artwork-masonry';
import { ArtworkTable } from './artwork-table';
import { Artwork } from '@prisma/client';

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
  return (
    <div>
      {viewType === 'grid' ? (
        <Box>
          <ArtworkMasonry artworks={artworks} />
          {hasNextPage && (
            <Center mt="xl">
              <Button
                onClick={onLoadMore}
                loading={isFetchingNextPage}
                variant="outline"
                size="lg"
              >
                {isFetchingNextPage ? 'Lade mehr...' : 'Mehr laden'}
              </Button>
            </Center>
          )}
        </Box>
      ) : (
        <ArtworkTable artworks={artworks} />
      )}
    </div>
  );
}
