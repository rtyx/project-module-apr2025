'use client';

import { apiLogger } from '@/app/lib/logger';
import { Button, Center, Container, Stack, Text, Title } from '@mantine/core';
import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    apiLogger.error({ error }, 'Artwork page error');
  }, [error]);

  return (
    <Container size="lg">
      <Center h={400}>
        <Stack align="center" gap="md">
          <Title order={2}>Ein Fehler ist aufgetreten</Title>
          <Text c="dimmed" ta="center">
            Das Kunstwerk konnte nicht geladen werden. Bitte versuchen Sie es
            erneut.
          </Text>
          <Button onClick={reset} variant="filled">
            Erneut versuchen
          </Button>
        </Stack>
      </Center>
    </Container>
  );
}
