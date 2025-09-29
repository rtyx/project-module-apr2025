'use client';

import { Box } from '@mantine/core';
import type { ArtworkCardArtwork } from './artwork-card';
import { ArtworkCard } from './artwork-card';
import styles from './artwork-masonry.module.css';

export const ArtworkMasonry = ({
  artworks,
  showArtistName = true,
}: {
  artworks: ArtworkCardArtwork[];
  showArtistName?: boolean;
}) => {
  // Split artworks into three columns for the masonry layout
  const column1: ArtworkCardArtwork[] = [];
  const column2: ArtworkCardArtwork[] = [];
  const column3: ArtworkCardArtwork[] = [];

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
    <Box className={styles.masonry} data-testid="artwork-masonry">
      <Box className={styles.column}>
        {column1.map(artwork => (
          <Box key={artwork.id} className={styles.item}>
            <ArtworkCard artwork={artwork} showArtistName={showArtistName} />
          </Box>
        ))}
      </Box>
      <Box className={styles.column}>
        {column2.map(artwork => (
          <Box key={artwork.id} className={styles.item}>
            <ArtworkCard artwork={artwork} showArtistName={showArtistName} />
          </Box>
        ))}
      </Box>
      <Box className={styles.column}>
        {column3.map(artwork => (
          <Box key={artwork.id} className={styles.item}>
            <ArtworkCard artwork={artwork} showArtistName={showArtistName} />
          </Box>
        ))}
      </Box>
    </Box>
  );
};
