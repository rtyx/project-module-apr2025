import type { ContentDescription } from '@/app/lib/clean-models';
import { Chip, Group, Space, Text } from '@mantine/core';
import Link from 'next/link';

interface ArtworkContentDescriptionsProps {
  contentDescription: ContentDescription;
}

export function ArtworkContentDescriptions({ contentDescription }: ArtworkContentDescriptionsProps) {

  // Collect all items into a flat array
  const allItems: Array<{ text: string; type: 'keyword' | 'artisticCurrency' | 'place' | 'type'; queryParam: string }> = [];

  // Add keywords
  if (contentDescription.keywords && contentDescription.keywords.length > 0) {
    contentDescription.keywords.forEach(keyword => {
      allItems.push({
        text: keyword,
        type: 'keyword',
        queryParam: 'keywords'
      });
    });
  }

  // Add artistic currency
  if (contentDescription.artisticCurrency) {
    allItems.push({
      text: contentDescription.artisticCurrency,
      type: 'artisticCurrency',
      queryParam: 'movements'
    });
  }

  // Add place GND
  if (contentDescription.placeGND) {
    allItems.push({
      text: contentDescription.placeGND,
      type: 'place',
      queryParam: 'places'
    });
  }

  // Add type
  if (contentDescription.type && contentDescription.type !== 'Unbekannt') {
    allItems.push({
      text: contentDescription.type,
      type: 'type',
      queryParam: 'types'
    });
  }

  if (allItems.length === 0) {
    return null;
  }

  return (
    <>
      <Text size="xs" c="gray.5" fw={400}>
        Stichworte
      </Text>
      <Group gap="xs" mt={8}>
        {allItems.map((item, index) => (
          <Link
            key={index}
            href={`/artworks?${item.queryParam}=${encodeURIComponent(item.text)}`}
            style={{ textDecoration: 'none' }}
          >
            <Chip
              variant="light"
              size="sm"
              color="blue"
              darkHidden
              style={{ cursor: 'pointer' }}
            >
              {item.text}
            </Chip>
            <Chip
              variant="light"
              size="sm"
              color="gray"
              lightHidden
              style={{ cursor: 'pointer' }}
            >
              {item.text}
            </Chip>
          </Link>
        ))}
      </Group>
      <Space h={16}></Space>
    </>
  );
}
