'use client';

import { Card, Image, Text, Stack, Box, Space, Group, ActionIcon } from '@mantine/core';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { IconZoom } from '@tabler/icons-react';
import { ArtworkArtisticMovement } from './artwork-artistic-movement';
import { FavoriteButton } from './favorite-button';
import { IIIFViewerButton } from './iiif-viewer-button';
import { IIIFViewerProvider } from './iiif-viewer-provider';
import styles from './artwork-card.module.css';
import type { Artwork } from '@/app/lib/types';

interface ArtworkCardWithViewerProps {
  artwork: Artwork;
  showArtistName?: boolean;
  showIIIFButton?: boolean;
}

export function ArtworkCardWithViewer({ 
  artwork, 
  showArtistName = true, 
  showIIIFButton = true 
}: ArtworkCardWithViewerProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  // Preserve all current search parameters in the backUrl
  const currentUrl = searchParams.toString() 
    ? `${pathname}?${searchParams.toString()}` 
    : pathname;

  return (
    <IIIFViewerProvider>
      <Box className={styles.cardContainer}>
        <Link href={`/artworks/${artwork.id}?backUrl=${encodeURIComponent(currentUrl)}`} className={styles.link}>
          <Box className={styles.imageContainer}>
            <Image 
              src={artwork.imageUrl || 'https://placehold.co/600x400?text=Placeholder'} 
              fallbackSrc="https://placehold.co/600x400?text=Placeholder" 
              alt={artwork.title || 'Kein Titel'}
              className={styles.image}
            />
            <Box className={styles.overlay}>
              <Group justify="space-between" align="flex-start" className={styles.overlayContent}>
                <Box className={styles.favoriteButton}>
                  <FavoriteButton artworkId={artwork.id.toString()} size="sm" variant="transparent" className={styles.whiteHeart} />
                </Box>
                {showIIIFButton && artwork.multimediaReference && (
                  <IIIFViewerButton
                    artworkId={artwork.id.toString()}
                    size="sm"
                    variant="transparent"
                    className={styles.whiteHeart}
                    showTooltip={true}
                    tooltipLabel="Hochauflösende Ansicht"
                  />
                )}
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
        {artwork.movements.length > 0 && (
          <Box className={styles.movements}>
            <ArtworkArtisticMovement movements={artwork.movements.join(';')} />
          </Box>
        )}
      </Box>
    </IIIFViewerProvider>
  );
}
