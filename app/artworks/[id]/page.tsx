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
import { ColorPalette } from '@/app/ui/artworks/color-palette';
import { IIIFViewerModal } from '@/app/ui/artworks/iiif-viewer-modal';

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
  const [iiifModalOpened, setIiifModalOpened] = useState(false);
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

  const openIiifViewer = () => {
    setIiifModalOpened(true);
  };

  const closeIiifViewer = () => {
    setIiifModalOpened(false);
  };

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
    <>
      <CloudBackground artworkId={id} opacity={0.5} blur={true}>
        <div className={styles.artworkDetailLayout}>
          {/* Left Column - Image */}
          <div className={styles.imageColumn}>
            <Box p="md">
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
                        onClick={openIiifViewer}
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
                <Box bg={colorScheme === 'dark' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)'} style={{ borderRadius: '0', overflow: 'hidden' }}>
                  <Image 
                    radius={0}
                    src={artwork.imageUrl || 'https://placehold.co/600x400?text=Placeholder'} 
                    height={800}
                    fit="contain"
                    alt={artwork.title || 'Kein Titel'} 
                  />
                </Box>
              )}
            </Box>
          </div>

          {/* Right Column - Artwork Details */}
          <div className={styles.detailsColumn}>
            <Box p="md">
              <Group justify="space-between">
                <Code style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>{artwork.inventoryKey}</Code>
                <CheckedLabel checked={!!artwork.checked}></CheckedLabel>
              </Group>
              <Space h={16}></Space>
              <Title c={colorScheme === 'dark' ? 'gray.2' : 'gray.8'} fw={600}>{artwork.title || 'Kein Titel'}</Title>
              <Space h={8}></Space>
              {artwork.personsDisplay && (
                <Text style={{ whiteSpace: 'break-spaces' }} c={colorScheme === 'dark' ? 'gray.3' : 'gray.7'} fw={500}>
                  {artwork.personsDisplay.split(/[,;]/).map((part, index) => {
                    const trimmedPart = part.trim();
                    if (!trimmedPart) return null;
                    
                    const personId = artwork.persons?.[index] || artwork.persons?.[0];
                    
                    if (personId) {
                      return (
                        <span key={index}>
                          {index > 0 && ', '}
                          <Link 
                            href={`/artists/${personId}`} 
                            style={{ 
                              color: 'inherit', 
                              textDecoration: 'none',
                              transition: 'text-decoration 0.2s ease'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                            onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                          >
                            {trimmedPart}
                          </Link>
                        </span>
                      );
                    }
                    
                    return (
                      <span key={index}>
                        {index > 0 && ', '}
                        {trimmedPart}
                      </span>
                    );
                  })}
                </Text>
              )}
              <Space h={16}></Space>
              
              <ArtworkDetailAttribute label="Weitere Titel" value={artwork.alternativeTitles} persons={artwork.persons}></ArtworkDetailAttribute>
              <Space h={12}></Space>
              <ArtworkDetailAttribute label="Datierung" value={artwork.date} persons={artwork.persons}></ArtworkDetailAttribute>
              <Space h={12}></Space>
              <ArtworkDetailAttribute label="Medium" value={artwork.technique} persons={artwork.persons}></ArtworkDetailAttribute>
              <Space h={12}></Space>
              
              <Group>
                <ArtworkDetailAttribute label="Massangaben" value={artwork.dimensions} persons={artwork.persons}></ArtworkDetailAttribute>
                <ArtworkDetailAttribute label="Dauer" value={artwork.duration} persons={artwork.persons}></ArtworkDetailAttribute>
              </Group>
              <Space h={12}></Space>
              
              <ArtworkDetailAttribute label="Inventarnummer" value={artwork.inventoryKey} persons={artwork.persons}></ArtworkDetailAttribute>
              <Space h={12}></Space>
              <ArtworkDetailAttribute label="Edition Nr." value={artwork.editionNr} persons={artwork.persons}></ArtworkDetailAttribute>
              <Space h={12}></Space>
              <ArtworkDetailAttribute label="Edition" value={artwork.edition} persons={artwork.persons}></ArtworkDetailAttribute>
              <Space h={12}></Space>
              
              <ArtworkDetailAttribute label="Creditline" value={artwork.credit} persons={artwork.persons}></ArtworkDetailAttribute>
              <Space h={12}></Space>
              <ArtworkDetailAttribute label="Zugangsjahr" value={artwork.acquisitionYear} persons={artwork.persons}></ArtworkDetailAttribute>
              <Space h={12}></Space>
              <ArtworkDetailAttribute label="Gattung" value={artwork.category} queryParam="categories" persons={artwork.persons}></ArtworkDetailAttribute>
              <Space h={12}></Space>
              
              <ArtworkDetailAttribute label="Klassifizierung" value={artwork.systematics} persons={artwork.persons}></ArtworkDetailAttribute>
              <Space h={12}></Space>
              <ArtworkDetailAttribute label="Kunstströmung" value={artwork.movements} persons={artwork.persons}></ArtworkDetailAttribute>
              <Space h={16}></Space>
              
              <ColorPalette artworkId={id} />
              <Space h={16}></Space>
              
              <ArtworkDetailAttribute label="Schlagworte" value={artwork.keywords} queryParam="keywords" persons={artwork.persons}></ArtworkDetailAttribute>
            </Box>
          </div>
        </div>
      </CloudBackground>

      {/* IIIF Viewer Modal */}
      {artwork.multimediaReference && (
        <IIIFViewerModal
          opened={iiifModalOpened}
          onClose={closeIiifViewer}
          artworkId={id}
        />
      )}
    </>
  );
} 