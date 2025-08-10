import { Box, Group, Skeleton, Space } from '@mantine/core';
import { ArtworkTableSkeleton } from '@/app/ui/artworks/artwork-table-skeleton';

export default function FavoritesLoading() {
  return (
    <Box>
      <Box>
        <Group justify="space-between" mb="xl">
          <Box>
            <Skeleton height={32} width={200} />
            <Skeleton height={16} width={100} mt={8} />
          </Box>
          <Group>
            <Skeleton height={36} width={120} />
            <Skeleton height={36} width={100} />
          </Group>
        </Group>
        <Skeleton height={48} width="100%" />
      </Box>
      <Space h={12} />
      <ArtworkTableSkeleton />
    </Box>
  );
}
