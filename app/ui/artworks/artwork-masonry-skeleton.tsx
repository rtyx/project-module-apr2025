import { Box, Skeleton, Stack } from '@mantine/core';
import styles from './artwork-masonry.module.css';

export function ArtworkMasonrySkeleton() {
  const generateSkeletonCards = (count: number) => {
    return Array.from({ length: count }).map((_, index) => (
      <Box key={index} className={styles.item}>
        <Skeleton height={Math.random() * 200 + 150} />
      </Box>
    ));
  };

  // Generate different numbers of cards for each column to simulate varying heights
  const column1Cards = generateSkeletonCards(4);
  const column2Cards = generateSkeletonCards(5);
  const column3Cards = generateSkeletonCards(4);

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
