import type { PersonExpanded } from '@/app/lib/person-transform';
import { BackButton } from '@/app/ui/button';
import { PersonArtworksSection } from '@/app/ui/persons';
import {
  Box,
  Container,
  Divider,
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
    const person = data.data as PersonExpanded; // Note: API returns { success: true, data: person }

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
              <Title order={1}>{person.name || 'Unknown Person'}</Title>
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
            {person.gnd && (
              <Box>
                <Text>
                  <a
                    href={person.gnd.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'inherit', textDecoration: 'underline' }}
                  >
                    {person.gnd.text || 'GND Link'}
                  </a>
                </Text>
              </Box>
            )}
            {person.addresses && person.addresses.length > 0 && (
              <Box>
                {person.addresses.map((address, index) => {
                  // Extract URL from HTML if present
                  const urlMatch = address.html?.match(/href="([^"]+)"/);
                  const url = urlMatch?.[1];

                  return (
                    <Text key={index}>
                      {url ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            color: 'inherit',
                            textDecoration: 'underline',
                          }}
                        >
                          {address.text || 'External Link'}
                        </a>
                      ) : (
                        address.text || 'External Link'
                      )}
                    </Text>
                  );
                })}
              </Box>
            )}
          </Stack>

          <Divider />

          {/* Artworks section */}
          <PersonArtworksSection objects={person.objects} />
        </Stack>
        <Space h="xl" />
      </Container>
    );
  } catch (error) {
    console.error('Error in PersonPage:', error);
    notFound();
  }
}
