'use client';

import { Button, Center, Container, Stack, Text, Title } from '@mantine/core';
import Link from 'next/link';

import { useTranslations } from '@/app/i18n/hooks/use-translations';

export default function NotFound() {
  const { t } = useTranslations();

  return (
    <Container size="md" py="xl">
      <Center h={400}>
        <Stack align="center" gap="lg">
          <Title order={1} size="h2" ta="center">
            {t('artworks.notFound.title')}
          </Title>
          <Text size="lg" c="dimmed" ta="center" maw={400}>
            {t('artworks.notFound.description')}
          </Text>
          <Button component={Link} href="../" variant="filled">
            {t('artworks.notFound.backToArtworks')}
          </Button>
        </Stack>
      </Center>
    </Container>
  );
}
