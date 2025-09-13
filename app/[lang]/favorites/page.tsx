import { Container, Text } from '@mantine/core';
import { getNestedTranslation, getTranslations } from '../../i18n/utils';
import type { Locale } from '../../i18n/settings';
import type { Metadata } from 'next';

import { Suspense } from 'react';

type Props = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const locale = lang as Locale;
  const translations = await getTranslations(locale);

  const navFavorites = getNestedTranslation(
    translations,
    'navigation.favorites',
    'Favoriten'
  );
  const title = `${navFavorites} - KUNSTHAUS Zürich`;

  // Use existing translation keys
  const description = getNestedTranslation(
    translations,
    'favorites.emptyDescription',
    locale === 'en'
      ? 'Browse the collection and add artworks to your favorites'
      : 'Durchsuchen Sie die Sammlung und fügen Sie Kunstwerke zu Ihren Favoriten hinzu'
  );

  return {
    title,
    description,
  };
}

export default function FavoritesPage() {
  return (
    <Suspense
      fallback={
        <Container>
          <Text>Loading…</Text>
        </Container>
      }
    >
      <Container>
        <Text>Favorites page - Zetcom API integration coming soon</Text>
      </Container>
    </Suspense>
  );
}
