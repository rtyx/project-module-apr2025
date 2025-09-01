import { apiLogger } from '@/app/lib/logger';
import type { Person } from '@/app/types/person';
import { BackButton } from '@/app/ui/button';
import { PersonArtworksSection, PersonChatContainer } from '@/app/ui/persons';
import {
    Box,
    Container,
    Divider,
    Grid,
    GridCol,
    Group,
    Space,
    Stack,
    Text,
    Title,
} from '@mantine/core';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

interface PersonPageProps {
  params: Promise<{
    id: string;
    lang: string;
  }>;
}

export async function generateMetadata({
  params,
}: PersonPageProps): Promise<Metadata> {
  try {
    const { id, lang } = await params;
    const artistId = parseInt(id);

    if (isNaN(artistId)) {
      return { title: 'Person Not Found' };
    }

    // Fetch person data for metadata
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/${lang}/persons/${artistId}`,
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
  const { id, lang } = await params;
  try {
    const artistId = parseInt(id);

    if (isNaN(artistId)) {
      notFound();
    }

    // Fetch data from the API endpoint
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/${lang}/persons/${artistId}`,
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
    const person = data.data as Person;

    if (!person) {
      notFound();
    }

    return (
      <Container size="xl">
        <Stack gap="lg">
          {/* Back button */}
          <BackButton href={`/${lang}/persons`} />

          {/* Person header */}
          <Group justify="space-between" align="flex-start">
            <Stack gap="xs">
              <Title order={1}>{person.name || 'Unknown Person'}</Title>
              {person.dates && (
                <Text size="sm" c="dimmed">
                  {person.dates}
                </Text>
              )}
            </Stack>
          </Group>

          <Space h="md" />

          {/* Person details and Chat in two columns */}
          <Grid gutter="lg">
            {/* Left column - Person details */}
            <GridCol span={{ base: 12, md: 6 }}>
              <Stack gap="md">
                <Text>Weiterführende Informationen</Text>
                {person.gndLink && (
                  <Box>
                    <Text>
                      {(() => {
                        // Extract URL and text from HTML if present
                        const urlMatch = person.gndLink.match(/href="([^"]+)"/);
                        const url = urlMatch?.[1];
                        const textMatch = person.gndLink.match(/>([^<]+)</);
                        const text = textMatch?.[1];

                        if (url) {
                          return (
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                color: 'inherit',
                                textDecoration: 'underline',
                              }}
                            >
                              {text || 'GND Link'}
                            </a>
                          );
                        }
                        return person.gndLink;
                      })()}
                    </Text>
                  </Box>
                )}
                {person.externalUrls && person.externalUrls.length > 0 && (
                  <Box>
                    {person.externalUrls.map((externalUrl, index) => (
                      <Text key={index}>
                        <a
                          href={externalUrl.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            color: 'inherit',
                            textDecoration: 'underline',
                          }}
                        >
                          {externalUrl.label || 'External Link'}
                        </a>
                      </Text>
                    ))}
                  </Box>
                )}
              </Stack>
            </GridCol>

            {/* Right column - Chat Container */}
            <GridCol span={{ base: 12, md: 6 }} style={{ minHeight: '400px' }}>
              <PersonChatContainer personId={id} personName={person.name} />
            </GridCol>
          </Grid>

          <Divider />

          {/* Artworks section */}
          <PersonArtworksSection objects={person.artworksRef} />
        </Stack>
        <Space h="xl" />
      </Container>
    );
  } catch (error) {
    apiLogger.error({ error }, 'Error in PersonPage');
    notFound();
  }
}
