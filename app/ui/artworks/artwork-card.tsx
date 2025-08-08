'use client';

import { Card, Image, Text, Stack, Box, Space } from '@mantine/core';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { ArtworkArtisticMovement } from './artwork-artistic-movement';
import styles from './artwork-card.module.css';
import type { Artwork } from '@/app/lib/types';

export function ArtworkCard({ artwork }: { artwork: Artwork }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  // Preserve all current search parameters in the backUrl
  const currentUrl = searchParams.toString() 
    ? `${pathname}?${searchParams.toString()}` 
    : pathname;

  return (
    <Box>
      <Link href={`/artworks/${artwork.id}?backUrl=${encodeURIComponent(currentUrl)}`} className={styles.link}>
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