'use client';

import {
  ActionIcon,
  Box,
  Button,
  Code,
  Container,
  Divider,
  Group,
  Image,
  Space,
  Text,
  Title,
  Tooltip,
  useMantineColorScheme,
  useMantineTheme
} from '@mantine/core';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { IconArrowLeft, IconZoom } from '@tabler/icons-react';
import { ArtworkDetailAttribute } from '@/app/ui/artworks/artwork-detail-attribute';
import { CheckedLabel } from '@/app/ui/artworks/checked-label';
import { FavoriteButton } from '@/app/ui/artworks/favorite-button';

// Use the inferred type from Prisma operations
type Artwork = Awaited<ReturnType<typeof import('@/app/lib/artworks').getArtwork>>;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ArtworkDetail({ params }: PageProps) {
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [loading, setLoading] = useState(true);
  const [id, setId] = useState<string>('');
  const searchParams = useSearchParams();
  const router = useRouter();
  const theme = useMantineTheme();
  const { colorScheme } = useMantineColorScheme();

  const backUrl = searchParams.get('backUrl') || '/artworks';

  useEffect(() => {
    const getParams = async () => {
      const { id: artworkId } = await params;
      setId(artworkId);
    };
    getParams();
  }, [params]);

  useEffect(() => {
    if (!id) return;

    const fetchUrl = `/api/artworks/${id}`;

    fetch(fetchUrl)
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch artwork');
        }
        return response.json();
      })
      .then(data => {
        if (data.artwork) {
          setArtwork(data.artwork);
        } else {
          setArtwork(null);
        }
        setLoading(false);
      })
      .catch(error => {
        console.error('Failed to fetch artwork:', error);
        setArtwork(null);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return <Container>
      <Text>Loading...</Text>
    </Container>;
  }

  if (!artwork) {
    router.push('/404');
    return null;
  }

  return (
    <Container>
      <Group justify="space-between" align="center">
        <Link href={decodeURIComponent(backUrl)}>
          <ActionIcon variant="default">
            <IconArrowLeft></IconArrowLeft>
          </ActionIcon>
        </Link>
        <Group gap="xs">
          <FavoriteButton 
            artworkId={id} 
            size="md" 
            variant="default" 
          />
          {artwork.multimediaReference && (
            <Tooltip label="Hochauflösende Ansicht" position="top">
              <ActionIcon
                component={Link}
                href={`/artworks/${id}/iiif`}
                target="_blank"
                rel="noopener noreferrer"
                variant="default"
                size="md"
              >
                <IconZoom size={18} />
              </ActionIcon>
            </Tooltip>
          )}
        </Group>
      </Group>
      <Space h={12}></Space>
      {artwork.imageUrl && <>
        <Box bg={colorScheme === 'dark' ? theme.colors.dark[5] : theme.colors.gray[1]}>
          <Image radius="md" src={artwork.imageUrl || 'https://placehold.co/600x400?text=Placeholder'} height={500}
                 fit="contain"
                 alt={artwork.title || 'Kein Titel'} />
        </Box>
        <Space h={12}></Space>
      </>}
      <Group justify="space-between">
        <Code>{artwork.inventoryKey}</Code>
        <CheckedLabel checked={!!artwork.checked}></CheckedLabel>
      </Group>
      <Group>
        <Title>{artwork.title || 'Kein Titel'}</Title>
      </Group>
      <Group>
        <Text style={{ whiteSpace: 'break-spaces' }}>{artwork.personsDisplay}</Text>
      </Group>
      <Space h={12}></Space>
      <Divider></Divider>
      <Space h={12}></Space>
      <ArtworkDetailAttribute label="Weitere Titel" value={artwork.alternativeTitles}></ArtworkDetailAttribute>
      <Space h={12}></Space>
      <ArtworkDetailAttribute label="Datierung" value={artwork.date}></ArtworkDetailAttribute>

      <ArtworkDetailAttribute label="Medium" value={artwork.technique}></ArtworkDetailAttribute>
      <Group>
        <ArtworkDetailAttribute label="Massangaben" value={artwork.dimensions}></ArtworkDetailAttribute>
        <ArtworkDetailAttribute label="Dauer" value={artwork.duration}></ArtworkDetailAttribute>
      </Group>
      <ArtworkDetailAttribute label="Inventarnummer" value={artwork.inventoryKey}></ArtworkDetailAttribute>

      <ArtworkDetailAttribute label="Edition Nr." value={artwork.editionNr}></ArtworkDetailAttribute>
      <ArtworkDetailAttribute label="Edition" value={artwork.edition}></ArtworkDetailAttribute>


      <ArtworkDetailAttribute label="Creditline" value={artwork.credit}></ArtworkDetailAttribute>
      <ArtworkDetailAttribute label="Zugangsjahr" value={artwork.acquisitionYear}></ArtworkDetailAttribute>
      <ArtworkDetailAttribute label="Gattung" value={artwork.category} queryParam="categories"></ArtworkDetailAttribute>

      <ArtworkDetailAttribute label="Klassifizierung" value={artwork.systematics}></ArtworkDetailAttribute>
      <ArtworkDetailAttribute label="Kunstströmung" value={artwork.movements}></ArtworkDetailAttribute>
      <ArtworkDetailAttribute label="Schlagworte" value={artwork.keywords}
                              queryParam="keywords"></ArtworkDetailAttribute>
    </Container>
  );
} 