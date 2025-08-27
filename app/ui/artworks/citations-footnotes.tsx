'use client';
import { Stack, Text } from '@mantine/core';
import type { Citation } from './types';

export function CitationsFootnotes({ citations }: { citations: Citation[] }) {
  if (!citations?.length) return null;
  return (
    <Stack gap="xs" mt="xs">
      {citations.map(c => (
        <Text key={c.n} size="xs" c="dimmed">
          [{c.n}] {c.type}:{c.sourceId} {c.title ? `— ${c.title}` : ''} (
          {c.lang})
        </Text>
      ))}
    </Stack>
  );
}
