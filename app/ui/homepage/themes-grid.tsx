'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { buildApiUrl, getSafeLocale } from '@/app/lib/utils/api-url';
import {
  Anchor,
  Card,
  Container,
  Image,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import Link from 'next/link';
import { useEffect, useState } from 'react';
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
  theme: Theme;
}

function ThemeCard({ theme }: ThemeCardProps) {
  const { locale } = useTranslations();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [_loading, setLoading] = useState(false);

  useEffect(() => {
    if (theme.artworkId) {
      setLoading(true);
      fetch(
        buildApiUrl(
          `artworks/${theme.artworkId}?imgSize=514`,
          getSafeLocale(locale)
        )
      )
        .then(response => response.json())
        .then(data => {
          if (data.success && data.data?.imageUrl) {
            setImageUrl(data.data.imageUrl);
          }
          setLoading(false);
        })
        .catch(error => {
          console.error(
            `Failed to fetch image for theme ${theme.title}:`,
            error
          );
          setLoading(false);
        });
    }
  }, [theme.artworkId, theme.title, locale]);

  const finalImageUrl = theme.artworkId ? imageUrl : theme.imageUrl;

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
          alt={`Thema: ${theme.title}`}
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

const themes: Theme[] = [
  {
    id: '1',
    title: 'Glacier Dreams',
    description:
      'Künstlerische Darstellungen von Gletscherlandschaften und Klimawandel',
    artworkId: 3882,
    href: '/artworks',
  },
  {
    id: '2',
    title: 'Albert Welti',
    description: 'Retrospektive des Schweizer Malers und Illustrators',
    artworkId: 3243,
    href: '/artworks',
  },
  {
    id: '3',
    title: 'Dada',
    description: 'Die revolutionäre Kunstbewegung des frühen 20. Jahrhunderts',
    artworkId: 2279,
    href: '/artworks',
  },
  {
    id: '4',
    title: '«Binge Watching»',
    description: 'Zeitgenössische Medienkunst und digitale Kultur',
    artworkId: 7650,
    href: '/artworks',
  },
  {
    id: '5',
    title: 'Provenienzforschung',
    description: 'Forschung zur Herkunft und Geschichte von Kunstwerken',
    artworkId: 2355,
    href: '/artworks',
  },
  {
    id: '6',
    title: 'Privatsammlung im Fokus',
    description: 'Einblicke in bedeutende private Kunstsammlungen',
    artworkId: 7819,
    href: '/artworks',
  },
  {
    id: '7',
    title: 'Künstlerinnen',
    description: 'Werke von Künstlerinnen aus verschiedenen Epochen',
    artworkId: 6731,
    href: '/artworks',
  },
  {
    id: '8',
    title: 'Meisterwerke',
    description: 'Höhepunkte der Sammlung des Kunsthaus Zürich',
    artworkId: 2433,
    href: '/artworks',
  },
];

export function ThemesGrid() {
  return (
    <section className={classes.themesSection}>
      <Container size="lg">
        <Stack gap="xl" py="xl">
          <Title order={2} size="h2" fw={600} ta="left">
            Aktuelle Themen
          </Title>

          <SimpleGrid
            cols={{ base: 1, xs: 1, sm: 2, md: 3, lg: 4 }}
            spacing={{ base: 'md', sm: 'lg' }}
          >
            {themes.map(theme => (
              <ThemeCard key={theme.id} theme={theme} />
            ))}
          </SimpleGrid>
        </Stack>
      </Container>
    </section>
  );
}
