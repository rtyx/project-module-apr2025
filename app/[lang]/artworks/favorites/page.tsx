'use client';

export const dynamic = 'force-dynamic';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { useFavorites } from '@/app/lib/hooks/use-favorites';
import { usePageTitle } from '@/app/lib/hooks/use-page-title';
import { apiLogger } from '@/app/lib/logger';
import { buildApiUrl, getSafeLocale } from '@/app/lib/utils/api-url';
import type {
  ArtworksResponse,
  ErrorResponse,
} from '@/app/types/api-responses';
import type { Artwork } from '@/app/types/artwork';
import type { ArtworkCardArtwork } from '@/app/ui/artworks/artwork-card';
import { ArtworkMasonry } from '@/app/ui/artworks/artwork-masonry';
import { ArtworkMasonrySkeleton } from '@/app/ui/skeletons';
import { Box, Center, Stack, Text, Title } from '@mantine/core';
import { useEffect, useState } from 'react';

export default function FavoritesPage() {
  const { t } = useTranslations();
  usePageTitle(
    `${t('navigation.favorites', 'Favoriten')} - ${t('navigation.artworks', 'Sammlung')} - KUNSTHAUS Zürich`
  );
  const { getFavoriteIds, isLoaded } = useFavorites();
  const [artworks, setArtworks] = useState<ArtworkCardArtwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { locale } = useTranslations();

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

        const response = await fetch(
          buildApiUrl(
            `artworks/by-ids?ids=${favoriteIds.join(',')}`,
            getSafeLocale(locale)
          )
        );

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `Failed to fetch favorites: ${response.status} ${errorText}`
          );
        }

        const data = (await response.json()) as
          | ArtworksResponse
          | ErrorResponse;

        // Type guard to check if it's an error response
        if ('error' in data) {
          throw new Error(data.error);
        }

        if (!data.artworks) {
          throw new Error('Invalid response format from API');
        }

        // Transform Artwork objects to ArtworkCardArtwork for the ArtworkCard component
        const transformedArtworks: ArtworkCardArtwork[] = data.artworks.map(
          (artwork: Artwork) => ({
            id: artwork.id,
            title: artwork.title,
            imageUrl: artwork.multimediaMainImageRef?.items?.[0]
              ?.thumbnails?.[0]?.sizes?.largeUri
              ? `/api/zetcom-images/${artwork.multimediaMainImageRef.items[0].thumbnails[0].sizes.largeUri}`
              : null,
            personsDisplay: artwork.personList,
            movements: [],
          })
        );

        setArtworks(transformedArtworks);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Unknown error occurred';

        apiLogger.error(
          {
            error: errorMessage,
            favoriteIds,
            locale,
          },
          'Failed to fetch favorite artworks'
        );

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
            <Text size="lg" c="red">
              Fehler beim Laden der Favoriten
            </Text>
            <Text size="sm" c="dimmed" ta="center" maw={400}>
              {error}
            </Text>
            <Text size="xs" c="dimmed">
              Bitte versuchen Sie es später erneut oder kontaktieren Sie den
              Support.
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
