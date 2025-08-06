import { Stack, Text } from '@mantine/core';
import { isArray } from 'is-what';
import { ArtworkDetailAttributeValue } from '@/app/ui/artworks/artwork-detail-attribute-value';

export function ArtworkDetailAttribute({ label, value, queryParam }: {
  label: string,
  value: string | null | string[],
  queryParam?: string
}) {
  if (!value || value.length === 0) {
    return <></>;
  }

  return <Stack mb={12} align="flex-start" gap={0}>
    <Text size="sm" c="dimmed" fw={400}>
      {label}
    </Text>
    {typeof value === 'string' && (
      <ArtworkDetailAttributeValue value={value} queryParam={queryParam}></ArtworkDetailAttributeValue>
    )}
    {isArray(value) && (
      value.map(v =>
        <ArtworkDetailAttributeValue key={v} value={v} queryParam={queryParam}></ArtworkDetailAttributeValue>
      )
    )}
  </Stack>;
} 