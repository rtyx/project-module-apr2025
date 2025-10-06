import { useTranslations } from '@/app/i18n/hooks/use-translations';
import type { Artwork } from '@/app/types/artwork';
import { Text } from '@mantine/core';

type Ownership = Artwork['ownership'][0];

interface ArtworkProvenanceProps {
  readonly ownership: Ownership[];
}

export function ArtworkProvenance({ ownership }: ArtworkProvenanceProps) {
  const { t } = useTranslations();

  if (!ownership || ownership.length === 0) {
    return null;
  }

  return (
    <>
      <Text size="xs" c="gray.5" fw={500}>
        {t('artworks.detail.provenance')}
      </Text>
      <ul
        style={{
          listStyleType: 'decimal',
          paddingLeft: '1.5rem',
        }}
      >
        {ownership.map((entry, index) => (
          <li
            key={entry.sort || index}
            style={{
              fontSize: '0.875rem',
              marginBottom: '0.25rem',
            }}
          >
            <Text span size="sm" c="gray.7" darkHidden style={{ whiteSpace: 'break-spaces' }}>
              {entry.provenance}
            </Text>
            <Text span size="sm" c="gray.3" lightHidden style={{ whiteSpace: 'break-spaces' }}>
              {entry.provenance}
            </Text>
            {entry.source && (
              <Text size="xs" c="dimmed" style={{ display: 'block', marginTop: '2px' }}>
                {t('artworks.detail.source')}: {entry.source}
              </Text>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
