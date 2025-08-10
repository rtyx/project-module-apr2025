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
import { GlassContainer } from '@/app/ui/artworks/glass-container';
import { ColorPalette } from '@/app/ui/artworks/color-palette';

import { CloudBackground } from '@/app/ui/artworks/cloud-background';
import styles from './artwork-detail.module.css';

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
    <CloudBackground artworkId={id} opacity={0.5} blur={true}>
      <div className={styles.artworkDetailLayout}>
        {/* Left Column - Image */}
        <div className={styles.imageColumn}>
          <GlassContainer variant={colorScheme === 'dark' ? 'dark' : 'light'}>
            <Group justify="space-between" align="center">
              <Link href={decodeURIComponent(backUrl)}>
                <ActionIcon 
                  variant="default" 
                  className={styles.glassButton}
                  data-dark={colorScheme === 'dark' || undefined}
                >
                  <IconArrowLeft></IconArrowLeft>
                </ActionIcon>
              </Link>
              <Group gap="xs">
                <FavoriteButton 
                  artworkId={id} 
                  size="md" 
                  variant="default" 
                  className={styles.glassButton}
                  data-dark={colorScheme === 'dark' || undefined}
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
                      className={styles.glassButton}
                      data-dark={colorScheme === 'dark' || undefined}
                    >
                      <IconZoom size={18} />
                    </ActionIcon>
                  </Tooltip>
                )}
              </Group>
            </Group>
            <Space h={12}></Space>
            {artwork.imageUrl && (
              <Box bg={colorScheme === 'dark' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)'} style={{ borderRadius: '12px', overflow: 'hidden' }}>
                <Image 
                  radius="md" 
                  src={artwork.imageUrl || 'https://placehold.co/600x400?text=Placeholder'} 
                  height={800}
                  fit="contain"
                  alt={artwork.title || 'Kein Titel'} 
                />
              </Box>
            )}
          </GlassContainer>
        </div>

        {/* Right Column - Artwork Details */}
        <div className={styles.detailsColumn}>
          <GlassContainer variant={colorScheme === 'dark' ? 'dark' : 'light'}>
            <Group justify="space-between">
              <Code style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>{artwork.inventoryKey}</Code>
              <CheckedLabel checked={!!artwork.checked}></CheckedLabel>
            </Group>
            <Space h={16}></Space>
            <Title style={{ color: colorScheme === 'dark' ? '#fff' : '#000' }}>{artwork.title || 'Kein Titel'}</Title>
            <Space h={8}></Space>
            <Text style={{ whiteSpace: 'break-spaces', color: colorScheme === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.8)' }}>{artwork.personsDisplay}</Text>
            <Space h={16}></Space>
            <Divider style={{ borderColor: colorScheme === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)' }}></Divider>
            <Space h={16}></Space>
            
            <ArtworkDetailAttribute label="Weitere Titel" value={artwork.alternativeTitles}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            <ArtworkDetailAttribute label="Datierung" value={artwork.date}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            <ArtworkDetailAttribute label="Medium" value={artwork.technique}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            
            <Group>
              <ArtworkDetailAttribute label="Massangaben" value={artwork.dimensions}></ArtworkDetailAttribute>
              <ArtworkDetailAttribute label="Dauer" value={artwork.duration}></ArtworkDetailAttribute>
            </Group>
            <Space h={12}></Space>
            
            <ArtworkDetailAttribute label="Inventarnummer" value={artwork.inventoryKey}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            <ArtworkDetailAttribute label="Edition Nr." value={artwork.editionNr}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            <ArtworkDetailAttribute label="Edition" value={artwork.edition}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            
            <ArtworkDetailAttribute label="Creditline" value={artwork.credit}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            <ArtworkDetailAttribute label="Zugangsjahr" value={artwork.acquisitionYear}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            <ArtworkDetailAttribute label="Gattung" value={artwork.category} queryParam="categories"></ArtworkDetailAttribute>
            <Space h={12}></Space>
            
            <ArtworkDetailAttribute label="Klassifizierung" value={artwork.systematics}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            <ArtworkDetailAttribute label="Kunstströmung" value={artwork.movements}></ArtworkDetailAttribute>
            <Space h={16}></Space>
            
            <ColorPalette artworkId={id} />
            <Space h={16}></Space>
            
            <ArtworkDetailAttribute label="Schlagworte" value={artwork.keywords} queryParam="keywords"></ArtworkDetailAttribute>
          </GlassContainer>
        </div>
      </div>
    </CloudBackground>
  );
} 