'use client';

import type { Person } from '@/app/types/person';
import { ArtworkCardArtwork } from '@/app/ui/artworks/artwork-card';
import { ArtworkMasonry } from '@/app/ui/artworks/artwork-masonry';
import { Stack, Text, Title } from '@mantine/core';

export interface PersonArtworksSectionProps {
  objects: Person['artworksRef'];
}

export function PersonArtworksSection({ objects }: PersonArtworksSectionProps) {
  if (!objects || objects.totalSizeLnu === 0) {
    return (
      <Stack gap="lg">
        <Title order={2}>Verwandte Objekte (0)</Title>
        <Text c="dimmed">
          No artworks found for this person in the collection.
        </Text>
      </Stack>
    );
  }

  const artworks =
    objects.items?.map(item => {
      return {
        id: item.referencedId,
        title: item.title,
        imageUrl: `/api/zetcom-images/${item.thumbnails?.[0]?.sizes?.largeUri}`,
      } as ArtworkCardArtwork;
    }) || [];

  return (
    <Stack gap="lg">
      <Title order={2}>Verwandte Objekte ({objects.totalSizeLnu})</Title>
      {artworks.length > 0 && (
        <ArtworkMasonry
          artworks={artworks}
          showArtistName={false} // Since this is already on a person's page
        />
      )}
    </Stack>
  );
}
