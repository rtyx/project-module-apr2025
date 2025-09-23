import { Container, Text } from '@mantine/core';
import { Suspense } from 'react';
export { generateMetadata } from './metadata';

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
