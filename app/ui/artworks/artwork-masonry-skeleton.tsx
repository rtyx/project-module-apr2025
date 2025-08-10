import { Box, Skeleton, Stack } from '@mantine/core';
import styles from './artwork-masonry.module.css';

export function ArtworkMasonrySkeleton() {
  const generateSkeletonCards = (count: number, baseHeight: number) => {
    return Array.from({ length: count }).map((_, index) => (
      <Box key={index} className={styles.item}>
        <Skeleton height={baseHeight + (index * 20)} />
      </Box>
    ));
  };

  // Generate different numbers of cards for each column with deterministic heights
  const column1Cards = generateSkeletonCards(4, 150);
  const column2Cards = generateSkeletonCards(5, 160);
  const column3Cards = generateSkeletonCards(4, 170);

  return (
    <Box className={styles.masonry}>
      <Box className={styles.column}>
        {column1Cards}
      </Box>
      <Box className={styles.column}>
        {column2Cards}
      </Box>
      <Box className={styles.column}>
        {column3Cards}
      </Box>
    </Box>
  );
}
