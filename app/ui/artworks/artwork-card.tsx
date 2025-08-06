'use client';

import { Card, Image, Text, Stack } from '@mantine/core';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArtworkArtisticMovement } from './artwork-artistic-movement';
import styles from './artwork-card.module.css';

// Use the inferred type from Prisma operations
type Artwork = Awaited<ReturnType<typeof import('@/app/lib/artworks').getArtwork>>;

export function ArtworkCard({ artwork }: { artwork: Artwork }) {
  const pathname = usePathname();

  return (
    <Card>
      <Link href={`/artworks/${artwork.id}?backUrl=${pathname}`} className={styles.link}>
        <Stack gap="xs">
          <Image
            src={artwork.imageUrl || 'https://placehold.co/600x400?text=Placeholder'}
            h={200}
            fallbackSrc="https://placehold.co/600x400?text=Placeholder"
            alt={artwork.title || 'No Title'}
          />
          <Text fw={600} size="lg" lineClamp={1} title={artwork.title || 'No Title'}>
            {artwork.title}
          </Text>
          <Text size="sm" c="dimmed" lineClamp={1}>
            {artwork.personsDisplay}
          </Text>
        </Stack>
      </Link>
      {artwork.movements && artwork.movements.length > 0 && (
        <ArtworkArtisticMovement 
          key={`movements-${artwork.id}`}
          movements={artwork.movements.join(';')} 
        />
      )}
    </Card>
  );
} 