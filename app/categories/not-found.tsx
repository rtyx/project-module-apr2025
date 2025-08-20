import { Box, Button, Center, Stack, Text, Title } from '@mantine/core';
import Link from 'next/link';

export default function NotFound() {
  return (
    <Box>
      <Center h={400}>
        <Stack align="center" gap="md">
          <Title order={1}>404 - Seite nicht gefunden</Title>
          <Text c="dimmed" ta="center">
            Die angeforderte Kategorie-Seite konnte nicht gefunden werden.
          </Text>
          <Button component={Link} href="/categories" variant="filled">
            Zurück zu Kategorien
          </Button>
        </Stack>
      </Center>
    </Box>
  );
}
