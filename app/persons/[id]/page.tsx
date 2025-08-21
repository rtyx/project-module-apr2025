import { BackButton } from '@/app/ui/button';
import { Box, Container, Divider, Group, Space, Stack, Text, Title, } from '@mantine/core';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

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
    const person = data.data; // Note: API returns { success: true, data: person }

    if (!person) {
      return { title: 'Person Not Found' };
    }

    return {
      title: `${person.name || 'Unknown Person'} - KUNSTHAUS`,
      description: `View information about ${person.name || 'this person'} at KUNSTHAUS`,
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
    const person = data.data; // Note: API returns { success: true, data: person }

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
                {person.name || 'Unknown Person'}
              </Title>
              {person.date && (
                <Text size="sm" c="dimmed">
                  {person.date}
                </Text>
              )}
            </Stack>
          </Group>

          <Space h="md" />

          {/* Person details */}
          <Stack gap="md">
            <Text>Weiterführende Informationen</Text>
            {person.gndLink && (
              <Box>
                <Text dangerouslySetInnerHTML={{ __html: person.gndLink }} />
              </Box>
            )}
            {person.urls && person.urls.length > 0 && (
              <Box>
                {person.urls.map((urlObj: any, index: number) => (
                  <Text key={index}>
                    <a href={urlObj.url} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>
                      {urlObj.label}
                    </a>
                  </Text>
                ))}
              </Box>
            )}
          </Stack>

          <Divider />

          {/* Artworks section */}
          <Stack gap="lg">
            <Title order={2}>Verwandte Objekte ({person.objects?.TotalSizeLnu || 0})</Title>
            {person.objects && person.objects.TotalSizeLnu > 0 ? (
              <Stack gap="md">
                {person.objects.Items && person.objects.Items.length > 0 && (
                  <Stack gap="xs">
                    {person.objects.Items.map((artwork: any, index: number) => (
                      <Box key={artwork.ReferencedId || index}>
                        <Link
                          href={`/artworks/${artwork.ReferencedId}`}
                          style={{ textDecoration: 'none' }}
                        >
                          <Text
                            component="span"
                            c="dimmed"
                            style={{ cursor: 'pointer' }}
                            td="underline"
                            size="sm"
                          >
                            {artwork.LinkLabelTxt_de || artwork.LinkLabelTxt_en || 'Untitled'}
                          </Text>
                        </Link>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Stack>
            ) : (
              <Text c="dimmed">
                No artworks found for this person in the collection.
              </Text>
            )}
          </Stack>
        </Stack>
      </Container>
    );
  } catch (error) {
    console.error('Error in PersonPage:', error);
    notFound();
  }
}
