'use client';

import { Container, Title, Text, Button, Stack, Center } from '@mantine/core';
import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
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
