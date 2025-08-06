import { Suspense } from 'react';
import { Title, Container } from '@mantine/core';
import { kunsthausDin } from '@/app/ui/fonts';
import Search from '@/app/ui/search';
import { fetchArtworks } from '@/app/lib/data';
import { ArtworkGrid } from '@/app/ui/artworks/artwork-grid';

export default async function Page({
  searchParams,
}: {
  searchParams?: Promise<{
    query?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const query = params?.query || '';
  const currentPage = Number(params?.page) || 1;
  
  const artworksData = await fetchArtworks(query, currentPage);

  return (
    <Container size="xl">
      <Title order={1} className={kunsthausDin.className} mb="lg">
        Artworks
      </Title>
      <Search placeholder="Search artworks..." />
      <Suspense key={query + currentPage}>
        <ArtworkGrid artworks={artworksData.data} />
      </Suspense>
    </Container>
  );
} 