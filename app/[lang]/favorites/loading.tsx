import { Container, Skeleton, Stack } from '@mantine/core';

export default function Loading() {
  return (
    <Container size="xl">
      <Skeleton height={40} width={200} mb="lg" />
      <Skeleton height={40} width="100%" mb="lg" />
      <Stack gap="md">
        {[1, 2, 3, 4, 5, 6].map(id => (
          <Skeleton key={`skeleton-${id}`} height={200} width="100%" />
        ))}
      </Stack>
    </Container>
  );
}
