import type { Ownership } from '@/app/lib/clean-models';
import { Text, useMantineColorScheme } from '@mantine/core';

interface ArtworkProvenanceProps {
  ownership: Ownership[];
}

export function ArtworkProvenance({ ownership }: ArtworkProvenanceProps) {
  const { colorScheme } = useMantineColorScheme();

  if (!ownership || ownership.length === 0) {
    return null;
  }

  return (
    <>
      <Text size="xs" c="gray.5" fw={500}>
        Provenienz
      </Text>
      <ul
        style={{
          listStyleType: 'decimal',
          paddingLeft: '1.5rem',
        }}
      >
        {ownership.map((entry, index) => (
          <li
            key={index}
            style={{
              fontSize: '0.875rem',
              color:
                colorScheme === 'dark' ? '#d1d5db' : '#374151',
              marginBottom: '0.25rem',
            }}
          >
            {entry.provenance}
            {entry.source && (
              <Text size="xs" c="dimmed" style={{ display: 'block', marginTop: '2px' }}>
                Quelle: {entry.source}
              </Text>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
