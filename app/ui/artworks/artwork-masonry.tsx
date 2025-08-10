'use client';

import { Box } from '@mantine/core';
import { ArtworkCard } from './artwork-card';
import styles from './artwork-masonry.module.css';
import type { Artwork } from '@/app/lib/types';

export function ArtworkMasonry({ 
  artworks, 
  showArtistName = true 
}: { 
  artworks: Artwork[];
  showArtistName?: boolean;
}) {
  // Split artworks into three columns for masonry layout
  const column1: Artwork[] = [];
  const column2: Artwork[] = [];
  const column3: Artwork[] = [];

  artworks.forEach((artwork, index) => {
    if (index % 3 === 0) {
      column1.push(artwork);
    } else if (index % 3 === 1) {
      column2.push(artwork);
    } else {
      column3.push(artwork);
    }
  });

  return (
    <Box className={styles.masonry}>
      <Box className={styles.column}>
        {column1.map((artwork) => (
          <Box key={artwork.id} className={styles.item}>
            <ArtworkCard artwork={artwork} showArtistName={showArtistName} />
          </Box>
        ))}
      </Box>
      <Box className={styles.column}>
        {column2.map((artwork) => (
          <Box key={artwork.id} className={styles.item}>
            <ArtworkCard artwork={artwork} showArtistName={showArtistName} />
          </Box>
        ))}
      </Box>
      <Box className={styles.column}>
        {column3.map((artwork) => (
          <Box key={artwork.id} className={styles.item}>
            <ArtworkCard artwork={artwork} showArtistName={showArtistName} />
          </Box>
        ))}
      </Box>
    </Box>
  );
}
