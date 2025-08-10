import { Skeleton, SimpleGrid } from '@mantine/core';

export function ArtistsMasonrySkeleton() {
  return (
    <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="md">
      {Array.from({ length: 12 }).map((_, index) => (
        <Skeleton key={index} height={200} radius="md" />
      ))}
    </SimpleGrid>
  );
}
