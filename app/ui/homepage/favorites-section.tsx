'use client';

import { 
  Container, 
  Title, 
  SimpleGrid, 
  Stack,
  Text
} from '@mantine/core';
import { useState, useEffect } from 'react';
import { useFavorites } from '@/app/lib/hooks/use-favorites';
import { ArtworkCard } from '@/app/ui/artworks/artwork-card';
import type { Artwork } from '@/app/lib/types';
import classes from './favorites-section.module.css';

interface FavoriteArtwork extends Artwork {
  // Extends the base Artwork type if needed
}

export function FavoritesSection() {
  const { getFavoriteIds, isLoaded } = useFavorites();
  const [favoriteArtworks, setFavoriteArtworks] = useState<FavoriteArtwork[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;

    const favoriteIds = getFavoriteIds();
    
    if (favoriteIds.length === 0) {
      setFavoriteArtworks([]);
      return;
    }

    const fetchFavorites = async () => {
      setLoading(true);
      try {
        // Fetch artworks for all favorite IDs with 514px thumbnails
        const artworkPromises = favoriteIds.map(id => 
          fetch(`/api/artworks/${id}?imgSize=514`)
            .then(response => response.json())
            .then(data => data.success ? data.data : null)
            .catch(error => {
              console.error(`Failed to fetch artwork ${id}:`, error);
              return null;
            })
        );

        const artworks = await Promise.all(artworkPromises);
        // Filter out any null results (failed requests) and ensure artwork has required properties
        const validArtworks = artworks.filter(artwork => artwork !== null && artwork.id);
        setFavoriteArtworks(validArtworks);
      } catch (error) {
        console.error('Failed to fetch favorite artworks:', error);
        setFavoriteArtworks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [isLoaded, getFavoriteIds]);

  // Don't render anything if not loaded or no favorites
  if (!isLoaded || getFavoriteIds().length === 0) {
    return null;
  }

  return (
    <section className={classes.favoritesSection}>
      <Container size="lg">
        <Stack gap="xl" py="xl">
          <Title order={2} size="h2" fw={600} ta="left">
            Ihre Favoriten
          </Title>
          
          {loading ? (
            <Text size="md" c="dimmed">
              Favoriten werden geladen...
            </Text>
            ) : favoriteArtworks.length === 0 ? (
            <Text size="md" c="dimmed">
              Keine Favoriten gefunden.
            </Text>
            ) : (
            <SimpleGrid 
              cols={{ base: 1, xs: 2, sm: 3, md: 4, lg: 5 }}
              spacing={{ base: "md", sm: "lg" }}
            >
              {favoriteArtworks
                .filter(artwork => artwork && artwork.id)
                .map((artwork) => (
                  <ArtworkCard key={artwork.id} artwork={artwork} />
                ))}
            </SimpleGrid>
            )}
        </Stack>
      </Container>
    </section>
  );
}
