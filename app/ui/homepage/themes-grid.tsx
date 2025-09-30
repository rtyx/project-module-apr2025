'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { buildApiUrl, getSafeLocale } from '@/app/lib/utils/api-url';
import { Anchor, Card, Container, Image, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ThemeCardSkeleton } from '../skeletons';
import classes from './themes-grid.module.css';

interface Theme {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  artworkId?: number;
  href: string;
}

interface ThemeCardProps {
  readonly theme: Theme;
}

function ThemeCard({ theme }: ThemeCardProps) {
  const { locale, t } = useTranslations();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (theme.artworkId) {
      setLoading(true);
      fetch(buildApiUrl(`artworks/${theme.artworkId}`, getSafeLocale(locale)))
        .then(response => response.json())
        .then(data => {
          if (
            data.data?.multimediaMainImageRef?.items?.[0]?.thumbnails?.[0]?.sizes?.extraLargeUri
          ) {
            setImageUrl(
              '/api/images/' +
                data.data.multimediaMainImageRef.items[0].thumbnails[0].sizes.extraLargeUri
            );
          } else if (data.data?.imageUrl) {
            setImageUrl(data.data.imageUrl);
          }
          setLoading(false);
        })
        .catch(error => {
          console.error(`Failed to fetch image for theme ${theme.title}:`, error);
          setLoading(false);
        });
    }
  }, [theme.artworkId, theme.title, locale]);

  const finalImageUrl = theme.artworkId ? imageUrl : theme.imageUrl;

  if (loading) {
    return <ThemeCardSkeleton />;
  }

  return (
    <Card
      key={theme.id}
      padding="lg"
      radius="md"
      withBorder
      component="article"
      className={classes.themeCard}
    >
      <Card.Section>
        <Image
          src={finalImageUrl}
          height={200}
          alt={`${t('homepage.themes.items.' + theme.id + '.title')} - ${theme.title}`}
          fallbackSrc="https://placehold.co/400x300/f8f9fa/6c757d?text=Bild"
        />
      </Card.Section>

      <Stack gap="sm" mt="md">
        <Anchor
          component={Link}
          href={`/${locale}${theme.href}`}
          fw={600}
          size="lg"
          className={classes.themeTitle}
        >
          {theme.title}
        </Anchor>

        {theme.description && (
          <Text size="sm" className={classes.themeDescription} lineClamp={3}>
            {theme.description}
          </Text>
        )}
      </Stack>
    </Card>
  );
}

const getThemes = (t: (key: string) => string): Theme[] => [
  {
    id: 'glacierDreams',
    title: t('homepage.themes.items.glacierDreams.title'),
    description: t('homepage.themes.items.glacierDreams.description'),
    artworkId: 3882,
    href: '/artworks',
  },
  {
    id: 'albertWelti',
    title: t('homepage.themes.items.albertWelti.title'),
    description: t('homepage.themes.items.albertWelti.description'),
    artworkId: 3243,
    href: '/artworks',
  },
  {
    id: 'dada',
    title: t('homepage.themes.items.dada.title'),
    description: t('homepage.themes.items.dada.description'),
    artworkId: 2279,
    href: '/artworks',
  },
  {
    id: 'bingeWatching',
    title: t('homepage.themes.items.bingeWatching.title'),
    description: t('homepage.themes.items.bingeWatching.description'),
    artworkId: 7650,
    href: '/artworks',
  },
  {
    id: 'provenanceResearch',
    title: t('homepage.themes.items.provenanceResearch.title'),
    description: t('homepage.themes.items.provenanceResearch.description'),
    artworkId: 2355,
    href: '/artworks',
  },
  {
    id: 'privateCollection',
    title: t('homepage.themes.items.privateCollection.title'),
    description: t('homepage.themes.items.privateCollection.description'),
    artworkId: 7819,
    href: '/artworks',
  },
  {
    id: 'femaleArtists',
    title: t('homepage.themes.items.femaleArtists.title'),
    description: t('homepage.themes.items.femaleArtists.description'),
    artworkId: 6731,
    href: '/artworks',
  },
  {
    id: 'masterpieces',
    title: t('homepage.themes.items.masterpieces.title'),
    description: t('homepage.themes.items.masterpieces.description'),
    artworkId: 2433,
    href: '/artworks',
  },
];

export function ThemesGrid() {
  const { t } = useTranslations();
  const [isLoading, setIsLoading] = useState(true);
  const themes = getThemes(t);

  useEffect(() => {
    // Simulate initial loading time for better UX
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <section className={classes.themesSection} data-testid="themes-grid">
      <Container size="lg">
        <Stack gap="xl" py="xl">
          <Title order={2} size="h2" fw={600} ta="left">
            {t('homepage.themes.title')}
          </Title>

          <SimpleGrid
            cols={{ base: 1, xs: 1, sm: 2, md: 3, lg: 4 }}
            spacing={{ base: 'md', sm: 'lg' }}
          >
            {isLoading
              ? // Show skeleton loading state
                Array.from({ length: 8 }, (_, index) => (
                  <ThemeCardSkeleton key={`skeleton-${index}`} />
                ))
              : themes.map(theme => <ThemeCard key={theme.id} theme={theme} />)}
          </SimpleGrid>
        </Stack>
      </Container>
    </section>
  );
}
