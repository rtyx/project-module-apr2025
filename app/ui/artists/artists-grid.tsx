'use client';

import { SimpleGrid, Card, Text, Stack } from '@mantine/core';
import Link from 'next/link';
import type { Artist } from '@/app/lib/types';

interface ArtistsGridProps {
  artists: Artist[];
}

export function ArtistsGrid({ artists }: ArtistsGridProps) {
  return (
    <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="md">
      {artists.map((artist) => (
        <Link 
          key={artist.id} 
          href={`/artists/${artist.id}`}
          style={{ textDecoration: 'none', display: 'block' }}
        >
          <Card shadow="sm" padding="lg" radius="md" withBorder style={{ cursor: 'pointer' }}>
            <Stack gap="xs">
              <Text size="lg" fw={600} lineClamp={2}>
                {artist.nameEn || artist.nameDe}
              </Text>
              
              {artist.dateEn && (
                <Text size="sm" c="dimmed">
                  {artist.dateEn}
                </Text>
              )}
              
              {artist.birthYear && (
                <Text size="sm" c="dimmed">
                  Born: {artist.birthYear}
                </Text>
              )}
            </Stack>
          </Card>
        </Link>
      ))}
    </SimpleGrid>
  );
}
