'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { apiLogger } from '@/app/lib/logger';
import { Button, Center, Container, Stack, Text, Title } from '@mantine/core';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>) {
  const { t } = useTranslations();

  useEffect(() => {
    apiLogger.error({ error }, 'Global application error');
  }, [error]);

  return (
    <html lang="en">
      <body>
        <Container size="lg">
          <Center h={400}>
            <Stack align="center" gap="md">
              <Title order={2}>{t('common.error')}</Title>
              <Text c="dimmed" ta="center">
                An unexpected error occurred. Please try again.
              </Text>
              <Button onClick={reset} variant="filled">
                Try again
              </Button>
            </Stack>
          </Center>
        </Container>
      </body>
    </html>
  );
}
