import { Box, Skeleton } from '@mantine/core';

export function ArtworkCardSkeleton() {
  return (
    <Box h={289}>
      <Skeleton h={200} />
      <Skeleton h={30} mt={10} />
      <Skeleton h={15} mt={5} />
    </Box>
  );
}
