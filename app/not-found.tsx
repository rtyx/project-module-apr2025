'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { Button, Center, Container, Stack, Text, Title } from '@mantine/core';
import Link from 'next/link';

export default function NotFound() {
  const { t } = useTranslations();

  return (
    <Container size="lg">
      <Center h={400}>
        <Stack align="center" gap="md">
          <Title order={1}>404</Title>
          <Title order={2}>{t('notFound.title')}</Title>
          <Text c="dimmed" ta="center">
            {t('notFound.description')}
          </Text>
          <Button component={Link} href="/" variant="filled">
            {t('notFound.goHome')}
          </Button>
        </Stack>
      </Center>
    </Container>
  );
}
