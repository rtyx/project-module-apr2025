'use client';

import { apiLogger } from '@/app/lib/logger';
import { Box, Center, Stack, Text, Title } from '@mantine/core';
import { useEffect, useState } from 'react';
import { useFavorites } from '@/app/lib/hooks/use-favorites';
import { ArtworkMasonry } from '@/app/ui/artworks/artwork-masonry';
import { ArtworkMasonrySkeleton } from '@/app/ui/artworks/artwork-masonry-skeleton';

export default function FavoritesPage() {
  const { getFavoriteIds, isLoaded } = useFavorites();
  const [artworks, setArtworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavorites = async () => {
      if (!isLoaded) return;

      const favoriteIds = getFavoriteIds();
      if (favoriteIds.length === 0) {
        setArtworks([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        // Fetch artworks by IDs with 514px thumbnails
        const response = await fetch(
          `/api/artworks/by-ids?ids=${favoriteIds.join(',')}&imgSize=514`
        );
        if (!response.ok) {
          throw new Error('Failed to fetch favorites');
        }

        const data = await response.json();
        setArtworks(data.artworks || []);
      } catch (error) {
        apiLogger.error({ error }, 'Error fetching favorites');
        setArtworks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [isLoaded, getFavoriteIds]);

  if (loading) {
    return (
      <Box>
        <Title mb="xl">Favoriten</Title>
        <ArtworkMasonrySkeleton />
      </Box>
    );
  }

  return (
    <Box>
      <Title mb="xl">Favoriten</Title>

      {artworks.length === 0 ? (
        <Center h={300}>
          <Stack align="center">
            <Text size="lg">Keine Favoriten gefunden</Text>
            <Text size="sm" c="dimmed" ta="center">
              Fügen Sie Kunstwerke zu Ihren Favoriten hinzu, um sie hier zu
              sehen
            </Text>
          </Stack>
        </Center>
      ) : (
        <ArtworkMasonry artworks={artworks} />
      )}
    </Box>
  );
}
