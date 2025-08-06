import { Container, Grid, GridCol, Stack, Title, Text, Badge, Group, Button, Image, Code, Divider } from '@mantine/core';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { IconArrowLeft } from '@tabler/icons-react';
import { getArtwork } from '@/app/lib/artworks';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ backUrl?: string }>;
}

export default async function Page({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { backUrl } = await searchParams;
  
  try {
    const artwork = await getArtwork(parseInt(id));
    
    if (!artwork) {
      notFound();
    }

    return (
      <Container size="lg">
        <Stack gap="xl">
          {/* Back button */}
          {backUrl && (
            <Button
              component={Link}
              href={decodeURIComponent(backUrl)}
              variant="subtle"
              leftSection={<IconArrowLeft size={16} />}
              size="sm"
            >
              Zurück zur Übersicht
            </Button>
          )}
          
          {/* Title */}
          <Title order={1}>
            {artwork.title || 'Kein Titel'}
          </Title>
          
          <Grid>
            {/* Image */}
            <GridCol span={6}>
              <Image
                src={artwork.imageUrl || 'https://placehold.co/600x400?text=Kein+Bild'}
                height={400}
                radius="md"
                fallbackSrc="https://placehold.co/600x400?text=Kein+Bild"
                alt={artwork.title || 'Kunstwerk'}
              />
            </GridCol>
            
            {/* Details */}
            <GridCol span={6}>
              <Stack gap="md">
                {artwork.personsDisplay && (
                  <div>
                    <Text fw={600} size="sm" c="dimmed">Kunstschaffende</Text>
                    <Text>{artwork.personsDisplay}</Text>
                  </div>
                )}
                
                {artwork.date && (
                  <div>
                    <Text fw={600} size="sm" c="dimmed">Datierung</Text>
                    <Text>{artwork.date}</Text>
                  </div>
                )}
                
                {artwork.technique && (
                  <div>
                    <Text fw={600} size="sm" c="dimmed">Medium</Text>
                    <Text>{artwork.technique}</Text>
                  </div>
                )}
                
                {artwork.dimensions && (
                  <div>
                    <Text fw={600} size="sm" c="dimmed">Maße</Text>
                    <Text>{artwork.dimensions}</Text>
                  </div>
                )}
                
                {artwork.place && (
                  <div>
                    <Text fw={600} size="sm" c="dimmed">Ort</Text>
                    <Text>{artwork.place}</Text>
                  </div>
                )}
                
                {artwork.inventoryKey && (
                  <div>
                    <Text fw={600} size="sm" c="dimmed">Inventarnummer</Text>
                    <Code>{artwork.inventoryKey}</Code>
                  </div>
                )}
                
                {artwork.category && (
                  <div>
                    <Text fw={600} size="sm" c="dimmed">Kategorie</Text>
                    <Text>{artwork.category}</Text>
                  </div>
                )}
              </Stack>
            </GridCol>
          </Grid>
          
          {/* Movements */}
          {artwork.movements && artwork.movements.length > 0 && (
            <div>
              <Text fw={600} size="sm" c="dimmed" mb="xs">Bewegungen</Text>
              <Group gap="xs">
                {artwork.movements.map((movement: string, index: number) => (
                  <Badge key={index} variant="light">
                    {movement}
                  </Badge>
                ))}
              </Group>
            </div>
          )}
          
          {/* Keywords */}
          {artwork.keywords && artwork.keywords.length > 0 && (
            <div>
              <Text fw={600} size="sm" c="dimmed" mb="xs">Schlagwörter</Text>
              <Group gap="xs">
                {artwork.keywords.map((keyword: string, index: number) => (
                  <Badge key={index} variant="outline">
                    {keyword}
                  </Badge>
                ))}
              </Group>
            </div>
          )}
          
          {/* Additional details */}
          {(artwork.alternativeTitles || artwork.credit || artwork.edition || artwork.acquisitionYear) && (
            <>
              <Divider />
              <Stack gap="md">
                {artwork.alternativeTitles && (
                  <div>
                    <Text fw={600} size="sm" c="dimmed">Alternative Titel</Text>
                    <Text>{artwork.alternativeTitles}</Text>
                  </div>
                )}
                
                {artwork.credit && (
                  <div>
                    <Text fw={600} size="sm" c="dimmed">Credit</Text>
                    <Text>{artwork.credit}</Text>
                  </div>
                )}
                
                {artwork.edition && (
                  <div>
                    <Text fw={600} size="sm" c="dimmed">Edition</Text>
                    <Text>{artwork.edition}</Text>
                  </div>
                )}
                
                {artwork.acquisitionYear && (
                  <div>
                    <Text fw={600} size="sm" c="dimmed">Erwerbungsjahr</Text>
                    <Text>{artwork.acquisitionYear}</Text>
                  </div>
                )}
              </Stack>
            </>
          )}
        </Stack>
      </Container>
    );
  } catch (error) {
    console.error('Error fetching artwork:', error);
    notFound();
  }
} 