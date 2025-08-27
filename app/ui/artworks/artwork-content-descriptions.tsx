import type { ContentDescription } from '@/app/lib/clean-models';
import { Chip, Group, Space, Text } from '@mantine/core';
import Link from 'next/link';

interface ArtworkContentDescriptionsProps {
  contentDescription: ContentDescription;
}

export function ArtworkContentDescriptions({
  contentDescription,
}: ArtworkContentDescriptionsProps) {
  if (!contentDescription || contentDescription.length === 0) {
    return null;
  }

  return (
    <>
      <Text size="xs" c="gray.5" fw={400}>
        Stichworte
      </Text>
      <Group gap="xs" mt={8}>
        {contentDescription.map((item, index) => (
          <Link
            key={index}
            href={`/de/collection?ff=%7B%22${item.filterKey}%22%3A%5B%22${encodeURIComponent(item.value)}%22%5D%7D`}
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
