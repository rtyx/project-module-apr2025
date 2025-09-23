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
import { notFound } from 'next/navigation';
export { generateMetadata } from './page-metadata';

interface PersonPageProps {
  params: Promise<{
    id: string;
    lang: string;
  }>;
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
                    <Text
                      dangerouslySetInnerHTML={{
                        __html: person.gndLink,
                      }}
                      style={{
                        color: 'inherit',
                      }}
                    />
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
