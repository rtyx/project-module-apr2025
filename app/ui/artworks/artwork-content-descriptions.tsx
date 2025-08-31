'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import type { ContentDescriptionItem, Vocab } from '@/app/types/artwork';
import { Chip, Group, Space, Text } from '@mantine/core';
import Link from 'next/link';

interface ArtworkContentDescriptionsProps {
  contentDescription: ContentDescriptionItem[];
}

export function ArtworkContentDescriptions({
  contentDescription,
}: ArtworkContentDescriptionsProps) {
  const { locale } = useTranslations();

  if (!contentDescription || contentDescription.length === 0) {
    return null;
  }

  // Extract keyword vocabulary and artistic current vocabulary items and filter out duplicates
  const keywordItems = contentDescription
    .flatMap(item => [
      ...(item.keyWordVoc ? [item.keyWordVoc] : []),
      ...(item.artisticCurrencVoc ? [item.artisticCurrencVoc] : []),
    ])
    .filter(
      (item): item is Vocab =>
        item !== null && item !== undefined && item.label !== undefined
    )
    .filter(
      (item, index, self) =>
        index === self.findIndex(t => t.label === item.label)
    );

  if (keywordItems.length === 0) {
    return null;
  }

  return (
    <>
      <Text size="xs" c="gray.5" fw={400}>
        Stichworte
      </Text>
      <Group gap="xs" mt={8}>
        {keywordItems.map((item, index) => (
          <Link
            key={`${item.id}-${index}`}
            href={`/${locale}/artworks?keywords=${encodeURIComponent(item.label)}`}
            style={{ textDecoration: 'none' }}
          >
            <Chip
              variant="light"
              size="sm"
              color="blue"
              darkHidden
              style={{ cursor: 'pointer' }}
            >
              {item.label}
            </Chip>
            <Chip
              variant="light"
              size="sm"
              color="gray"
              lightHidden
              style={{ cursor: 'pointer' }}
            >
              {item.label}
            </Chip>
          </Link>
        ))}
      </Group>
      <Space h={16}></Space>
    </>
  );
}
