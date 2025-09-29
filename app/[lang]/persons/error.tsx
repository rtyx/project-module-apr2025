'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { apiLogger } from '@/app/lib/logger';
import { Button, Center, Container, Stack, Text, Title } from '@mantine/core';
import { useEffect } from 'react';

export default function PersonsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useTranslations();

  useEffect(() => {
    apiLogger.error({ error }, 'Persons page error');
  }, [error]);

  return (
    <Container size="lg">
      <Center h={400}>
        <Stack align="center" gap="md">
          <Title order={2}>{t('common.error')}</Title>
          <Text c="dimmed" ta="center">
            {t('persons.list.loading')} - {t('common.error')}
          </Text>
          <Button onClick={reset} variant="filled">
            {t('artworks.error.retry')}
          </Button>
        </Stack>
      </Center>
    </Container>
  );
}
