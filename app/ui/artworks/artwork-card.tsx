'use client';

import { Card, Image, Text, Stack, Box, Space } from '@mantine/core';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArtworkArtisticMovement } from './artwork-artistic-movement';
import styles from './artwork-card.module.css';

// Define the Artwork type based on the Prisma schema
type Artwork = {
  id: number;
  title?: string;
  imageUrl?: string;
  personsDisplay?: string;
  movements: string[];
};

export function ArtworkCard({ artwork }: { artwork: Artwork }) {
  const pathname = usePathname();

  return (
    <Box>
      <Link href={`/artworks/${artwork.id}?backUrl=${pathname}`} className={styles.link}>
        <Box>
          <Image radius="md" src={artwork.imageUrl || 'https://placehold.co/600x400?text=Placeholder'} h={200}
                 fallbackSrc="https://placehold.co/600x400?text=Placeholder" alt={artwork.title || 'Kein Titel'} />
          <Text truncate="end" size="xl" style={{ marginTop: '10px' }} title={artwork.title || 'Kein Titel'}>
            {artwork.title}
          </Text>
          <Text size="sm" truncate="end">
            {artwork.personsDisplay}
          </Text>
        </Box>
      </Link>
      <Space h={6} />
      {artwork.movements.map((movement, index) => (
        <ArtworkArtisticMovement key={index} movements={movement} />
      ))}
    </Box>
  );
} 