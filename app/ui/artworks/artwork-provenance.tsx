import type { Artwork } from '@/app/types/artwork';
import { Text } from '@mantine/core';

type Ownership = Artwork['ownership'][0];

interface ArtworkProvenanceProps {
  ownership: Ownership[];
}

export function ArtworkProvenance({ ownership }: ArtworkProvenanceProps) {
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
              marginBottom: '0.25rem',
            }}
          >
            <Text
              span
              size="sm"
              c="gray.7"
              darkHidden
              style={{ whiteSpace: 'break-spaces' }}
            >
              {entry.provenance}
            </Text>
            <Text
              span
              size="sm"
              c="gray.3"
              lightHidden
              style={{ whiteSpace: 'break-spaces' }}
            >
              {entry.provenance}
            </Text>
            {entry.source && (
              <Text
                size="xs"
                c="dimmed"
                style={{ display: 'block', marginTop: '2px' }}
              >
                Quelle: {entry.source}
              </Text>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
