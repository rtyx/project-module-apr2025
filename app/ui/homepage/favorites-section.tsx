'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { useFavorites } from '@/app/lib/hooks/use-favorites';
import { buildApiUrl, getSafeLocale } from '@/app/lib/utils/api-url';
import type { Artwork } from '@/app/types/artwork';
import type { ArtworkCardArtwork } from '@/app/ui/artworks/artwork-card';
import { ArtworkMasonry } from '@/app/ui/artworks/artwork-masonry';
import { Anchor, Container, Stack, Text, Title } from '@mantine/core';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import classes from './favorites-section.module.css';

interface FavoriteArtwork extends Artwork {
  // Extends the base Artwork type if needed
}

export function FavoritesSection() {
  const { getFavoriteIds, isLoaded, removeFavorite } = useFavorites();
  const { locale } = useTranslations();
  const [favoriteArtworks, setFavoriteArtworks] = useState<
    ArtworkCardArtwork[]
  >([]);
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
        // Limit to 6 favorites for the homepage
        const limitedFavoriteIds = favoriteIds.slice(0, 6);

        // Fetch artworks for limited favorite IDs with 514px thumbnails
        const artworkPromises = limitedFavoriteIds.map(id =>
          fetch(
            buildApiUrl(`artworks/${id}?imgSize=514`, getSafeLocale(locale))
          )
            .then(response => response.json())
            .then(data => (data.success ? data.data : null))
            .catch(error => {
              console.error(`Failed to fetch artwork ${id}:`, error);
              return null;
            })
        );

        const artworks = await Promise.all(artworkPromises);

        // Filter out any null results (failed requests) and ensure artwork has required properties
        const validArtworks = artworks.filter(
          artwork => artwork !== null && artwork.id
        );

        // Transform Artwork objects to ArtworkCardArtwork for the ArtworkCard component
        const transformedArtworks = validArtworks.map(artwork => ({
          id: artwork.id,
          title: artwork.title,
          imageUrl: artwork.multimediaMainImageRef?.items?.[0]?.thumbnails?.[0]
            ?.sizes?.largeUri
            ? `/api/zetcom-images/${artwork.multimediaMainImageRef.items[0].thumbnails[0].sizes.largeUri}`
            : null,
          personsDisplay: artwork.personList,
          movements: [], // Movements not available in full Artwork type
        }));

        setFavoriteArtworks(transformedArtworks);
      } catch (error) {
        console.error('Failed to fetch favorite artworks:', error);
        setFavoriteArtworks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [isLoaded, getFavoriteIds, removeFavorite]);

  // Don't render anything if not loaded or no favorites
  if (!isLoaded || getFavoriteIds().length === 0) {
    return null;
  }

  return (
    <section className={classes.favoritesSection}>
      <Container size="lg">
        <Stack gap="xl" py="xl">
          <Stack gap="xs">
            <Title order={2} size="h2" fw={600} ta="left">
              Ihre Favoriten
            </Title>
            <Anchor
              component={Link}
              href={`/${locale}/artworks/favorites`}
              size="sm"
              c="dimmed"
            >
              Alle Favoriten anzeigen
            </Anchor>
          </Stack>

          {loading ? (
            <Text size="md" c="dimmed">
              Favoriten werden geladen...
            </Text>
          ) : favoriteArtworks.length === 0 ? (
            <Text size="md" c="dimmed">
              Keine Favoriten gefunden.
            </Text>
          ) : (
            <ArtworkMasonry artworks={favoriteArtworks} showArtistName={true} />
          )}
        </Stack>
      </Container>
    </section>
  );
}
