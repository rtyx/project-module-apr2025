import { Container, Skeleton, Stack } from '@mantine/core';

export default function Loading() {
  return (
    <Container size="xl">
      <Skeleton height={40} width={200} mb="lg" />
      <Skeleton height={40} width="100%" mb="lg" />
      <Stack gap="md">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} height={200} width="100%" />
        ))}
      </Stack>
    </Container>
  );
}
