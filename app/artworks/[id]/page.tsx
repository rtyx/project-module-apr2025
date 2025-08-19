'use client';

import {
  Box,
  Code,
  Container,
  Divider,
  Group,
  Space,
  Text,
  Title,
  useMantineColorScheme,
  useMantineTheme,
} from '@mantine/core';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

import { BackButton } from '@/app/ui/button';
import { ArtworkDetailAttribute } from '@/app/ui/artworks/artwork-detail-attribute';
import { FavoriteButton } from '@/app/ui/artworks/favorite-button';
import { IIIFViewerButton } from '@/app/ui/artworks/iiif-viewer-button';
import { IIIFViewerProvider } from '@/app/ui/artworks/iiif-viewer-provider';
import { Image } from '@mantine/core';

import { CloudBackground } from '@/app/ui/artworks/cloud-background';
import { RelatedMultimediaObjects } from '@/app/ui/artworks/related-multimedia-objects';
import styles from './artwork-detail.module.css';

// TODO: Update type for Zetcom API integration
import type { Artwork } from '@/app/lib/types';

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
      <CloudBackground artworkId={id} opacity={0.5} blur={true}>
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
                  {artwork.multimediaItems &&
                    artwork.multimediaItems.length > 0 && (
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
              {artwork.multimediaItems && artwork.multimediaItems.length > 0 ? (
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
                    src={`/api/zetcom-images/ria-ws/application/module/Multimedia/${artwork.multimediaItems.find(item => item.isMainImage)?.id || artwork.multimediaItems[0].id}/thumbnail?size=EXTRA_LARGE`}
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

              {artwork.personsDisplay && (
                <Text
                  style={{ whiteSpace: 'break-spaces' }}
                  c={colorScheme === 'dark' ? 'gray.3' : 'gray.7'}
                  fw={500}
                >
                  {artwork.personsDisplay.split(/[,;]/).map((part, index) => {
                    const trimmedPart = part.trim();
                    if (!trimmedPart) return null;

                    const personId =
                      artwork.persons?.[index] || artwork.persons?.[0];

                    if (personId) {
                      return (
                        <span key={index}>
                          {index > 0 && ', '}
                          <Link
                            href={`/persons/${personId}`}
                            style={{
                              color: 'inherit',
                              textDecoration: 'none',
                              transition: 'text-decoration 0.2s ease',
                            }}
                            onMouseEnter={e =>
                              (e.currentTarget.style.textDecoration =
                                'underline')
                            }
                            onMouseLeave={e =>
                              (e.currentTarget.style.textDecoration = 'none')
                            }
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

              {/* Brief Description */}
              {artwork.briefDescription && (
                <ArtworkDetailAttribute
                  value={artwork.briefDescription}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Further Titles */}
              {artwork.titleFurther && (
                <ArtworkDetailAttribute
                  label="Weitere Titel"
                  value={artwork.titleFurther}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Material/Technique */}
              {artwork.materialTechnique && (
                <ArtworkDetailAttribute
                  label="Medium"
                  value={artwork.materialTechnique}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Dimensions */}
              {artwork.dimensions && (
                <ArtworkDetailAttribute
                  label="Dimensionen"
                  value={artwork.dimensions}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Duration (if applicable) */}
              {artwork.duration && (
                <ArtworkDetailAttribute
                  label="Dauer"
                  value={artwork.duration}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Inventory Number */}
              <ArtworkDetailAttribute
                label="Inventarnummer"
                value={artwork.inventoryKey}
                persons={artwork.persons}
              ></ArtworkDetailAttribute>

              {/* Creditline */}
              {artwork.creditline && (
                <ArtworkDetailAttribute
                  label="Creditline"
                  value={artwork.creditline}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Divider */}
              <Divider my="md" />

              {/* Signature/Inscription */}
              {artwork.inscription && (
                <ArtworkDetailAttribute
                  label="Signatur/Inschrift"
                  value={artwork.inscription}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Acquisition Year */}
              {artwork.acquisitionYear && (
                <ArtworkDetailAttribute
                  label="Zugangsjahr"
                  value={artwork.acquisitionYear}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Provenance */}
              {artwork.ownershipEntries &&
                artwork.ownershipEntries.length > 0 && (
                  <>
                    <Space h={16}></Space>
                    <Text size="xs" c="gray.5" fw={500}>
                      Provenienz
                    </Text>
                    <ul
                      style={{
                        listStyleType: 'decimal',
                        paddingLeft: '1.5rem',
                      }}
                    >
                      {artwork.ownershipEntries.map(
                        (entry: any, index: number) => (
                          <li
                            key={index}
                            style={{
                              fontSize: '0.875rem',
                              color:
                                colorScheme === 'dark' ? '#d1d5db' : '#374151',
                              marginBottom: '0.25rem',
                            }}
                          >
                            {entry.provenanceText}
                          </li>
                        )
                      )}
                    </ul>
                    <Space h={16}></Space>
                  </>
                )}

              {/* Provenance Literature */}
              {artwork.provenanceLiterature && (
                <ArtworkDetailAttribute
                  label="Literatur (Provenienz)"
                  value={artwork.provenanceLiterature}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* About Provenance */}
              {artwork.aboutProvenance && (
                <ArtworkDetailAttribute
                  label="Zur Provenienz"
                  value={artwork.aboutProvenance}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Divider */}
              <Divider my="md" />

              {/* Category/Object Type */}
              {artwork.category && (
                <ArtworkDetailAttribute
                  label="Objekttyp"
                  value={artwork.category}
                  queryParam="categories"
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Classification/Systematic */}
              {artwork.systematic && (
                <ArtworkDetailAttribute
                  label="Klassifizierung"
                  value={artwork.systematic}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Keywords */}
              {artwork.keywords && artwork.keywords.length > 0 && (
                <ArtworkDetailAttribute
                  label="Stichworte"
                  value={artwork.keywords}
                  queryParam="keywords"
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Artistic Movements */}
              {artwork.movements && artwork.movements.length > 0 && (
                <ArtworkDetailAttribute
                  label="Kunstströmung"
                  value={artwork.movements}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Place */}
              {artwork.place && (
                <ArtworkDetailAttribute
                  label="Ort"
                  value={artwork.place}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Object Number */}
              {artwork.objectNumber && (
                <ArtworkDetailAttribute
                  label="Objektnummer"
                  value={artwork.objectNumber}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Inventory Key */}
              {artwork.inventoryKey && (
                <ArtworkDetailAttribute
                  label="Inventarschlüssel"
                  value={artwork.inventoryKey}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Content Descriptions */}
              {artwork.contentDescriptions &&
                artwork.contentDescriptions.length > 0 && (
                  <>
                    <Text size="sm" c="gray.6" fw={500}>
                      Inhaltliche Beschreibungen
                    </Text>
                    {artwork.contentDescriptions.map(
                      (cd: any, index: number) => (
                        <Box key={index} mb={8}>
                          <Text size="xs" c="gray.5" fw={400}>
                            {cd.contentType?.name || 'Unbekannt'}
                          </Text>
                          <Text
                            size="sm"
                            c={colorScheme === 'dark' ? 'gray.3' : 'gray.7'}
                          >
                            {cd.keyword?.name ||
                              cd.artisticMovement?.name ||
                              'Keine Angabe'}
                          </Text>
                        </Box>
                      )
                    )}
                    <Space h={16}></Space>
                  </>
                )}

              {/* Current Location */}
              {artwork.currentLocation && (
                <ArtworkDetailAttribute
                  label="Aktueller Standort"
                  value={artwork.currentLocation}
                  persons={artwork.persons}
                ></ArtworkDetailAttribute>
              )}

              {/* Related Objects */}
              {artwork.multimediaObjectReferences &&
                artwork.multimediaObjectReferences.length > 0 && (
                  <RelatedMultimediaObjects
                    multimediaObjectReferences={
                      artwork.multimediaObjectReferences
                    }
                  />
                )}
            </Box>
          </div>
        </div>
      </CloudBackground>
    </IIIFViewerProvider>
  );
}
