'use client';
import { Anchor, Stack, Text } from '@mantine/core';
import { useParams } from 'next/navigation';
import type { Citation } from './types';

export function CitationsFootnotes({ citations }: { readonly citations: Citation[] }) {
  const params = useParams();
  const lang = (params.lang as string) || 'de';

  if (!citations?.length) return null;

  const getCitationUrl = (citation: Citation): string | null => {
    switch (citation.type) {
      case 'artwork':
        return `/${lang}/artworks/${citation.sourceId}`;
      case 'person':
        return `/${lang}/persons/${citation.sourceId}`;
      case 'external':
        return citation.sourceUrl || null;
      default:
        return null;
    }
  };

  const getCitationText = (citation: Citation): string => {
    const baseText = `${citation.type}:${citation.sourceId}`;
    const titleText = citation.title ? ` — ${citation.title}` : '';
    const langText = ` (${citation.lang})`;

    if (citation.type === 'external' && citation.sourceType) {
      return `${citation.sourceType.toUpperCase()}${titleText}${langText}`;
    }

    return `${baseText}${titleText}${langText}`;
  };

  return (
    <Stack gap="xs" mt="xs">
      {citations.map(c => {
        const url = getCitationUrl(c);
        const text = getCitationText(c);

        return (
          <Text key={c.n} size="xs" c="dimmed">
            [{c.n}]{' '}
            {url ? (
              <Anchor
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'inherit', textDecoration: 'underline' }}
              >
                {text}
              </Anchor>
            ) : (
              text
            )}
          </Text>
        );
      })}
    </Stack>
  );
}
