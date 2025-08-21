'use client';

import {
  Box,
  Code,
  Container,
  Divider,
  Group,
  Image,
  Space,
  Text,
  Title,
  useMantineColorScheme,
  useMantineTheme,
} from '@mantine/core';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { ArtworkContentDescriptions } from '@/app/ui/artworks/artwork-content-descriptions';
import { ArtworkDetailAttribute } from '@/app/ui/artworks/artwork-detail-attribute';
import { ArtworkPeopleList } from '@/app/ui/artworks/artwork-people-list';
import { ArtworkProvenance } from '@/app/ui/artworks/artwork-provenance';
import { FavoriteButton } from '@/app/ui/artworks/favorite-button';
import { IIIFViewerButton } from '@/app/ui/artworks/iiif-viewer-button';
import { IIIFViewerProvider } from '@/app/ui/artworks/iiif-viewer-provider';
import { BackButton } from '@/app/ui/button';

import { CloudBackground } from '@/app/ui/artworks/cloud-background';
import styles from './artwork-detail.module.css';

import type { Artwork } from '@/app/lib/clean-models';
import { IconEye, IconEyeOff } from '@tabler/icons-react';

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
        if (data.success && data.data) {
          // API now returns clean, transformed data directly
          setArtwork(data.data);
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
    return (
      <Container>
        <Text>Loading...</Text>
      </Container>
    );
  }

  if (!artwork) {
    router.push('/404');
    return null;
  }

  return (
    <IIIFViewerProvider currentArtworkId={id}>
      <CloudBackground artworkId={id} opacity={0.5} blur={true} showGradient={false}>
        <div className={styles.artworkDetailLayout}>
          {/* Left Column - Image */}
          <div className={styles.imageColumn}>
            <Box p="md">
              <Group justify="space-between" align="center">
                <BackButton href={decodeURIComponent(backUrl)} />
                <Group gap="xs">
                  <FavoriteButton
                    artworkId={id}
                    size="md"
                    variant="default"
                    className={styles.glassButton}
                    data-dark={colorScheme === 'dark' || undefined}
                  />
                  {artwork.mainImage?.totalSize && artwork.mainImage.totalSize > 0 && (
                      <IIIFViewerButton
                        artworkId={id}
                        size="md"
                        variant="default"
                        className={styles.glassButton}
                        showTooltip={true}
                        tooltipLabel="Hochauflösende Ansicht"
                      />
                    )}
                </Group>
              </Group>
              <Space h={12}></Space>
              {artwork.mainImage?.items && artwork.mainImage.items.length > 0 ? (
                <Box
                  ta="center"
                  style={{
                    minHeight: '400px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Image
                    src={`/api/zetcom-images/${artwork.mainImage.items[0].thumbnails[0].sizes.extraLargeUri}`}
                    alt={artwork.title || 'Artwork'}
                    style={{
                      width: '100%',
                      maxHeight: '80vh',
                      objectFit: 'contain',
                    }}
                  />
                </Box>
              ) : (
                <Box
                  p="xl"
                  ta="center"
                  style={{
                    borderRadius: 'var(--mantine-radius-md)',
                  }}
                >
                  <Text c="dimmed">Kein Bild verfügbar</Text>
                </Box>
              )}
            </Box>
          </div>

          {/* Right Column - Artwork Details */}
          <div className={styles.detailsColumn}>
            <Box p="md">
              <Group justify="space-between">
                <Code
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }}
                >
                  {artwork.id}
                </Code>
              </Group>
              <Space h={16}></Space>
              <Title c={colorScheme === 'dark' ? 'gray.2' : 'gray.8'} fw={600}>
                {artwork.title || 'Kein Titel'}
              </Title>
              {/* Date */}
              {artwork.date}
              <Space h={8}></Space>

              {/* People and Display Status */}
              <Group gap="xl" align="flex-start">
                {/* Left Column - People */}
                <Box style={{ flex: 1 }}>
                  {artwork.people?.items && artwork.people.items.length > 0 && (
                    <ArtworkPeopleList people={artwork.people.items} />
                  )}
                </Box>
                
                {/* Right Column - Display Status and Location */}
                <Box style={{ flex: 1 }} ta="right">
                  {/* Display Status with Icon */}
                  <Group gap="xs" mb={4} justify="flex-end">
                    {artwork.onView ? (
                      <>
                        <IconEye size={16} color="var(--mantine-color-gray-5)" />
                        <Text size="xs" c="gray.5" fw={500}>
                          Ausgestellt
                        </Text>
                      </>
                    ) : (
                      <>
                        <IconEyeOff size={16} color="var(--mantine-color-gray-5)" />
                        <Text size="xs" c="gray.5" fw={500}>
                          Nicht ausgestellt
                        </Text>
                      </>
                    )}
                  </Group>
                  
                  {/* Current Location (only if on display) */}
                  {artwork.currentLocation && artwork.onView && (
                    <Text
                      size="sm"
                      c={colorScheme === 'dark' ? 'gray.3' : 'gray.7'}
                      style={{ marginBottom: '8px' }}
                      ta="right"
                    >
                      {artwork.currentLocationDetail?.location}
                    </Text>
                  )}
                </Box>
              </Group>

              <Divider my="md" />

              {/* Brief Description */}
              {artwork.briefDescription && (
                <ArtworkDetailAttribute
                  value={artwork.briefDescription}
                ></ArtworkDetailAttribute>
              )}

              {/* Further Titles */}
              {artwork.titleFurther && (
                <ArtworkDetailAttribute
                  label="Weitere Titel"
                  value={artwork.titleFurther}
                ></ArtworkDetailAttribute>
              )}

              {/* Medium */}
              {artwork.materialTechnique && (
                <ArtworkDetailAttribute
                  label="Medium"
                  value={artwork.materialTechnique}
                ></ArtworkDetailAttribute>
              )}

              {/* Dimensions */}
              {artwork.dimensions && (
                <ArtworkDetailAttribute
                  label="Dimensionen"
                  value={artwork.dimensions}
                ></ArtworkDetailAttribute>
              )}

              {/* Duration (if applicable) */}
              {artwork.duration && (
                <ArtworkDetailAttribute
                  label="Dauer"
                  value={artwork.duration}
                ></ArtworkDetailAttribute>
              )}

              {/* Inventory Number */}
              {artwork.inventoryNumber && (
                <ArtworkDetailAttribute
                  label="Inventarnummer"
                  value={artwork.inventoryNumber}
                ></ArtworkDetailAttribute>
              )}

              {/* Creditline */}
              {artwork.creditline && (
                <ArtworkDetailAttribute
                  label="Creditline"
                  value={artwork.creditline}
                ></ArtworkDetailAttribute>
              )}

              {/* Divider */}
              <Divider my="md" />

              {/* Signature/Inscription */}
              {artwork.inscription && (
                <ArtworkDetailAttribute
                  label="Signatur/Inschrift"
                  value={artwork.inscription}
                ></ArtworkDetailAttribute>
              )}

              {/* Acquisition Year */}
              {artwork.acquisitionYear && (
                <ArtworkDetailAttribute
                  label="Zugangsjahr"
                  value={artwork.acquisitionYear}
                ></ArtworkDetailAttribute>
              )}

              {/* Provenance */}
              {artwork.ownership && artwork.ownership.length > 0 && (
                <ArtworkProvenance ownership={artwork.ownership} />
              )}

              {/* Provenance Literature */}
              {artwork.provenanceLiterature && (
                <ArtworkDetailAttribute
                  label="Literatur (Provenienz)"
                  value={artwork.provenanceLiterature}
                ></ArtworkDetailAttribute>
              )}

              {/* About Provenience */}
              {artwork.aboutProvenance && (
                <ArtworkDetailAttribute
                  label="Zur Provenienz"
                  value={artwork.aboutProvenance}
                ></ArtworkDetailAttribute>
              )}

              {/* Divider */}
              <Divider my="md" />

              {/* Literature */}
              {artwork.literature && (
                <ArtworkDetailAttribute
                  label="Literatur (allgemein)"
                  value={artwork.literature}
                ></ArtworkDetailAttribute>
              )}

              {/* Divider */}
              <Divider my="md" />

              {/* Category/Object Type */}
              {artwork.category?.label && (
                <ArtworkDetailAttribute
                  label="Objekttyp"
                  value={artwork.category.label}
                  queryParam="categories"
                ></ArtworkDetailAttribute>
              )}

              {/* Classification/Systematic */}
              {artwork.systematics?.label && (
                <ArtworkDetailAttribute
                  label="Klassifizierung"
                  value={artwork.systematics.label}
                ></ArtworkDetailAttribute>
              )}

              {/* Content Descriptions */}
              {artwork.contentDescription && (
                <ArtworkContentDescriptions
                  contentDescription={artwork.contentDescription}
                />
              )}
            </Box>
          </div>
        </div>
      </CloudBackground>
    </IIIFViewerProvider>
  );
}
