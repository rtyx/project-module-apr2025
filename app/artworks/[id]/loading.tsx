import { Container, Grid, GridCol, Skeleton, Stack, Title } from '@mantine/core';

export default function Loading() {
  return (
    <Container size="lg">
      <Stack gap="xl">
        {/* Title skeleton */}
        <Skeleton height={40} width={300} />
        
        <Grid>
          {/* Image skeleton */}
          <GridCol span={6}>
            <Skeleton height={400} radius="md" />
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
            </Stack>
          </GridCol>
        </Grid>
        
        {/* Additional details skeleton */}
        <Stack gap="md">
          <Skeleton height={24} width={200} />
          <Skeleton height={16} width="100%" />
          <Skeleton height={16} width="90%" />
          <Skeleton height={16} width="85%" />
        </Stack>
      </Stack>
    </Container>
  );
} 