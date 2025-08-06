import { Grid, GridCol, Skeleton, Stack } from '@mantine/core';

export function ArtworkGridSkeleton() {
  const cards = Array.from({ length: 12 }).map((_, index) => (
    <GridCol key={index} span={4}>
      <Stack gap="xs">
        <Skeleton height={200} radius="md" />
        <Skeleton height={20} width="80%" />
        <Skeleton height={16} width="60%" />
      </Stack>
    </GridCol>
  ));

  return (
    <Grid>
      {cards}
    </Grid>
  );
} 