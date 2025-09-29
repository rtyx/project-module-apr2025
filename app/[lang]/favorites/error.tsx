'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { apiLogger } from '@/app/lib/logger';
import { Button, Center, Container, Stack, Text, Title } from '@mantine/core';
import { useEffect } from 'react';

export default function FavoritesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useTranslations();

  useEffect(() => {
    apiLogger.error({ error }, 'Favorites page error');
  }, [error]);

  return (
    <Container size="lg">
      <Center h={400}>
        <Stack align="center" gap="md">
          <Title order={2}>{t('favorites.error')}</Title>
          <Text c="dimmed" ta="center">
            {t('favorites.errorDescription')}
          </Text>
          <Button onClick={reset} variant="filled">
            {t('artworks.error.retry')}
          </Button>
        </Stack>
      </Center>
    </Container>
  );
}
