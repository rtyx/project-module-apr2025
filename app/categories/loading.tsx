import { Box, Skeleton, Stack, Title } from '@mantine/core';

export default function Loading() {
  return (
    <Box>
      <Title order={1} mb="xl">
        Kategorien
      </Title>
      <Stack gap="md">
        {Array.from({ length: 20 }).map((_, index) => (
          <Skeleton key={index} height={60} radius="md" />
        ))}
      </Stack>
    </Box>
  );
}
