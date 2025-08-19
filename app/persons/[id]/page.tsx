import {
  Container,
  Title,
  Text,
  Stack,
  Group,
  Code,
  Space,
  Divider,
  Grid,
  GridCol,
  Box,
  Button,
} from '@mantine/core';
import { notFound } from 'next/navigation';
import { ArtworkCard } from '@/app/ui/artworks/artwork-card';
import { ArtworkMasonry } from '@/app/ui/artworks/artwork-masonry';
import { BackButton } from '@/app/ui/button';
import Link from 'next/link';
import { Metadata } from 'next';

interface PersonPageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({
  params,
}: PersonPageProps): Promise<Metadata> {
  try {
    const { id } = await params;
    const artistId = parseInt(id);

    if (isNaN(artistId)) {
      return { title: 'Person Not Found' };
    }

    // Fetch person data for metadata
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/persons/${artistId}`,
      {
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      return { title: 'Person Not Found' };
    }

    const data = await response.json();
    const person = data.person;

    if (!person) {
      return { title: 'Person Not Found' };
    }

    return {
      title: `${person.name} - KUNSTHAUS`,
      description: `View artworks by ${person.name} at KUNSTHAUS`,
    };
  } catch (error) {
    return { title: 'Person - KUNSTHAUS' };
  }
}

export default async function PersonPage({ params }: PersonPageProps) {
  try {
    const { id } = await params;
    const artistId = parseInt(id);

    if (isNaN(artistId)) {
      notFound();
    }

    // Fetch data from the API endpoint
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/persons/${artistId}`,
      {
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        notFound();
      }
      throw new Error('Failed to fetch person');
    }

    const data = await response.json();
    const person = data.person;

    if (!person) {
      notFound();
    }

    return (
      <Container size="xl">
        <Stack gap="lg">
          {/* Back button */}
          <BackButton href="/persons" />

          {/* Person header */}
          <Group justify="space-between" align="flex-start">
            <Stack gap="xs">
              <Title order={1}>
                {person.first} {person.name}
              </Title>
              <Text size="sm" c="dimmed">
                {person.lifeDataCombined}
              </Text>
            </Stack>
          </Group>

          <Space h="md" />

          {/* Person details */}
          <Stack gap="md">
            <Box>
              <Text>{person.lifeData}</Text>
            </Box>
          </Stack>

          <Divider />

          {/* Artworks section */}
          <Stack gap="lg">
            <Title order={2}>Werke ({person.artworks?.length || 0})</Title>

            {person.artworks && person.artworks.length > 0 ? (
              <>
                {/* Artworks with images using masonry layout */}
                {person.artworks.filter(
                  (artwork: any) =>
                    artwork.multimediaItems &&
                    artwork.multimediaItems.length > 0
                ).length > 0 && (
                  <ArtworkMasonry
                    artworks={person.artworks.filter(
                      (artwork: any) =>
                        artwork.multimediaItems &&
                        artwork.multimediaItems.length > 0
                    )}
                    showArtistName={false}
                  />
                )}

                {/* Artworks without images as list of links */}
                {person.artworks.filter(
                  (artwork: any) =>
                    !artwork.multimediaItems ||
                    artwork.multimediaItems.length === 0
                ).length > 0 && (
                  <Stack gap="xs">
                    <Title order={3}>Weitere Werke</Title>
                    {person.artworks
                      .filter(
                        (artwork: any) =>
                          !artwork.multimediaItems ||
                          artwork.multimediaItems.length === 0
                      )
                      .map((artwork: any) => (
                        <Link
                          key={artwork.id}
                          href={`/artworks/${artwork.id}`}
                          style={{ textDecoration: 'none' }}
                        >
                          <Text
                            component="span"
                            c="dimmed"
                            style={{ cursor: 'pointer' }}
                            td="underline"
                            size="sm"
                          >
                            {artwork.title || 'Untitled'}
                            {artwork.date && ` (${artwork.date})`}
                          </Text>
                        </Link>
                      ))}
                  </Stack>
                )}
              </>
            ) : (
              <Text c="dimmed">No artworks found for this person.</Text>
            )}
          </Stack>
        </Stack>
      </Container>
    );
  } catch (error) {
    console.error('Error in ArtistPage:', error);
    notFound();
  }
}
