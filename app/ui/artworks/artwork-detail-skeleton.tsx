import { Box, Container, Grid, GridCol, Group, Skeleton, Stack } from '@mantine/core';

export function ArtworkDetailSkeleton() {
  return (
    <Container size="lg">
      <Stack gap="xl">
        {/* Header with back button and title */}
        <Group justify="space-between" align="center">
          <Skeleton height={32} width={100} />
          <Skeleton height={40} width={300} />
          <Skeleton height={32} width={32} />
        </Group>

        <Grid>
          {/* Image skeleton */}
          <GridCol span={6}>
            <Stack gap="md">
              <Skeleton height={400} radius="md" />
              <Group>
                <Skeleton height={40} width={120} />
                <Skeleton height={40} width={120} />
              </Group>
            </Stack>
          </GridCol>

          {/* Details skeleton */}
          <GridCol span={6}>
            <Stack gap="md">
              <Skeleton height={24} width="80%" />
              <Skeleton height={20} width="60%" />
              <Skeleton height={20} width="70%" />
              <Skeleton height={20} width="50%" />
              <Skeleton height={20} width="90%" />
              <Skeleton height={20} width="40%" />
              <Skeleton height={20} width="75%" />
              <Skeleton height={20} width="65%" />
              
              {/* People section */}
              <Box mt="lg">
                <Skeleton height={20} width={150} mb="sm" />
                <Stack gap="xs">
                  <Skeleton height={16} width="100%" />
                  <Skeleton height={16} width="90%" />
                  <Skeleton height={16} width="80%" />
                </Stack>
              </Box>
            </Stack>
          </GridCol>
        </Grid>

        {/* Additional details skeleton */}
        <Stack gap="md">
          <Skeleton height={24} width={200} />
          <Skeleton height={16} width="100%" />
          <Skeleton height={16} width="90%" />
          <Skeleton height={16} width="85%" />
          <Skeleton height={16} width="95%" />
        </Stack>

        {/* Provenance section */}
        <Stack gap="md">
          <Skeleton height={24} width={180} />
          <Skeleton height={16} width="100%" />
          <Skeleton height={16} width="85%" />
          <Skeleton height={16} width="90%" />
        </Stack>

        {/* Chat section */}
        <Box>
          <Skeleton height={24} width={120} mb="md" />
          <Skeleton height={200} radius="md" />
        </Box>
      </Stack>
    </Container>
  );
}
