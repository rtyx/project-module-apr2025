'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { Box, Group, Image, Text } from '@mantine/core';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { ArtworkArtisticMovement } from './artwork-artistic-movement';
import styles from './artwork-card.module.css';
import { FavoriteButton } from './favorite-button';
import { IIIFViewerButton } from './iiif-viewer-button';

export interface ArtworkCardArtwork {
  title: string;
  id: number;
  imageUrl: string | null;
  personsDisplay?: string;
  movements?: string[];
  date?: string;
  materialTechnique?: string;
  objectNumber?: string;
}

export function ArtworkCard({
  artwork,
  showArtistName = true,
}: {
  readonly artwork: ArtworkCardArtwork;
  readonly showArtistName?: boolean;
}) {
  const { t } = useTranslations();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { locale } = useTranslations();

  // Preserve all current search parameters in the backUrl
  const currentUrl = searchParams.toString() ? `${pathname}?${searchParams.toString()}` : pathname;

  return (
    <Box className={styles.cardContainer}>
      <Link
        href={`/${locale}/artworks/${artwork.id}?backUrl=${encodeURIComponent(currentUrl)}`}
        className={styles.link}
      >
        <Box className={styles.imageContainer}>
          <Image
            src={artwork.imageUrl || 'https://placehold.co/600x400?text=Placeholder'}
            fallbackSrc="https://placehold.co/600x400?text=Placeholder"
            alt={artwork.title || 'Kein Titel'}
            className={styles.image}
          />
          <Box className={styles.overlay}>
            <Group gap="xs" className={styles.buttonsGroup}>
              {artwork.imageUrl && (
                <IIIFViewerButton
                  artworkId={artwork.id.toString()}
                  size="sm"
                  variant="transparent"
                  className={styles.whiteHeart}
                  showTooltip={true}
                  tooltipLabel={t('artwork.highResolutionView')}
                />
              )}
              <FavoriteButton
                artworkId={artwork.id.toString()}
                size="sm"
                variant="transparent"
                className={styles.whiteHeart}
              />
            </Group>
            <Text className={styles.title} size="lg" fw={600}>
              {artwork.title || 'Kein Titel'}
            </Text>
            {showArtistName && (
              <Text className={styles.author} size="sm">
                {artwork.personsDisplay}
              </Text>
            )}
          </Box>
        </Box>
      </Link>
      {artwork.movements && artwork.movements.length > 0 && (
        <Box className={styles.movements}>
          <ArtworkArtisticMovement movements={artwork.movements.join(';')} />
        </Box>
      )}
    </Box>
  );
}
