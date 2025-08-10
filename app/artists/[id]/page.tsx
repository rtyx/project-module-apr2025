import { Container, Title, Text, Stack, Group, Code, Space, Divider, Grid, GridCol, Box, Button } from '@mantine/core';
import { notFound } from 'next/navigation';
import { ArtworkCard } from '@/app/ui/artworks/artwork-card';
import { IconArrowLeft } from '@tabler/icons-react';
import Link from 'next/link';
import { Metadata } from 'next';

interface ArtistPageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({ params }: ArtistPageProps): Promise<Metadata> {
  try {
    const { id } = await params;
    const artistId = parseInt(id);
    
    if (isNaN(artistId)) {
      return { title: 'Artist Not Found' };
    }

    // Fetch artist data for metadata
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/artists/${artistId}`, {
      cache: 'no-store'
    });

    if (!response.ok) {
      return { title: 'Artist Not Found' };
    }

    const data = await response.json();
    const artist = data.artist;

    if (!artist) {
      return { title: 'Artist Not Found' };
    }

    return {
      title: `${artist.name} - KUNSTHAUS`,
      description: `View artworks by ${artist.name} at KUNSTHAUS`,
    };
  } catch (error) {
    return { title: 'Artist - KUNSTHAUS' };
  }
}

export default async function ArtistPage({ params }: ArtistPageProps) {
  try {
    const { id } = await params;
    const artistId = parseInt(id);
    
    if (isNaN(artistId)) {
      notFound();
    }

    // Fetch data from the API endpoint
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/artists/${artistId}`, {
      cache: 'no-store'
    });

    if (!response.ok) {
      if (response.status === 404) {
        notFound();
      }
      throw new Error('Failed to fetch artist');
    }

    const data = await response.json();
    const artist = data.artist;

    if (!artist) {
      notFound();
    }

    return (
      <Container size="xl">
        <Stack gap="lg">
          {/* Back button */}
          <Button
            component={Link}
            href="/artists"
            leftSection={<IconArrowLeft size={16} />}
            variant="subtle"
            size="sm"
          >
            Back to Artists
          </Button>

          {/* Artist header */}
          <Group justify="space-between" align="flex-start">
            <Stack gap="xs">
              <Title order={1}>{artist.first} {artist.name}</Title>
              <Text size="sm" c="dimmed">{artist.lifeDataCombined}</Text>
            </Stack>
          </Group>

          <Space h="md" />

          {/* Artist details */}
          <Stack gap="md">
            <Box>
              <Text size="sm" c="dimmed" mb={4}>Life Data</Text>
              <Text>{artist.lifeData}</Text>
            </Box>
          </Stack>

          <Divider />

          {/* Artworks section */}
          <Stack gap="lg">
            <Title order={2}>Artworks ({artist.artworks?.length || 0})</Title>
            
            {artist.artworks && artist.artworks.length > 0 ? (
              <Grid>
                {artist.artworks.map((artwork: any) => (
                  <GridCol key={artwork.id} span={{ base: 12, sm: 6, md: 4, lg: 3 }}>
                    <ArtworkCard artwork={artwork} />
                  </GridCol>
                ))}
              </Grid>
            ) : (
              <Text c="dimmed">No artworks found for this artist.</Text>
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
