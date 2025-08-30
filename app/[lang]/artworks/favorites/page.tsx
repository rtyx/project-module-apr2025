'use client';

import { useFavorites } from '@/app/lib/hooks/use-favorites';
import { apiLogger } from '@/app/lib/logger';
import { ArtworkMasonry } from '@/app/ui/artworks/artwork-masonry';
import { ArtworkMasonrySkeleton } from '@/app/ui/artworks/artwork-masonry-skeleton';
import { Box, Center, Stack, Text, Title } from '@mantine/core';
import { useEffect, useState } from 'react';

export default function FavoritesPage() {
  const { getFavoriteIds, isLoaded } = useFavorites();
  const [artworks, setArtworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFavorites = async () => {
      if (!isLoaded) return;

      const favoriteIds = getFavoriteIds();
      if (favoriteIds.length === 0) {
        setArtworks([]);
        setLoading(false);
        setError(null);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // Fetch artworks by IDs with 514px thumbnails
        const response = await fetch(
          `/api/artworks/by-ids?ids=${favoriteIds.join(',')}&imgSize=514`
        );
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to fetch favorites: ${response.status} ${errorText}`);
        }

        const data = await response.json();
        
        if (!data.artworks) {
          throw new Error('Invalid response format from API');
        }
        
        setArtworks(data.artworks);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        
        // Log the error with proper structure
        apiLogger.error({ 
          error: errorMessage, 
          favoriteIds: getFavoriteIds(),
          stack: error instanceof Error ? error.stack : undefined,
          timestamp: new Date().toISOString()
        }, 'Error fetching favorites');
        
        setError(errorMessage);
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

  if (error) {
    return (
      <Box>
        <Title mb="xl">Favoriten</Title>
        <Center h={300}>
          <Stack align="center">
            <Text size="lg" c="red">Fehler beim Laden der Favoriten</Text>
            <Text size="sm" c="dimmed" ta="center">
              {error}
            </Text>
          </Stack>
        </Center>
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
