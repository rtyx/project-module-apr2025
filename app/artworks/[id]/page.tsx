import {
  Box,
  Code,
  Divider,
  Group,
  Image,
  Space,
  Text,
  Title
} from '@mantine/core';
import { IconEye, IconEyeOff } from '@tabler/icons-react';
import { notFound } from 'next/navigation';

import { ArtworkChatContainer } from '@/app/ui/artworks/artwork-chat-container';
import { ArtworkContentDescriptions } from '@/app/ui/artworks/artwork-content-descriptions';
import { ArtworkDetailAttribute } from '@/app/ui/artworks/artwork-detail-attribute';
import { ArtworkPeopleList } from '@/app/ui/artworks/artwork-people-list';
import { ArtworkProvenance } from '@/app/ui/artworks/artwork-provenance';
import { FavoriteButton } from '@/app/ui/artworks/favorite-button';
import { IIIFViewerButton } from '@/app/ui/artworks/iiif-viewer-button';
import { IIIFViewerProvider } from '@/app/ui/artworks/iiif-viewer-provider';
import { BackButton } from '@/app/ui/button';

import styles from './artwork-detail.module.css';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ backUrl?: string }>;
}

export default async function ArtworkDetail({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { backUrl = '/artworks' } = await searchParams;

  // Fetch artwork data server-side
  const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/artworks/${id}`);
  
  if (!response.ok) {
    notFound();
  }

  const data = await response.json();
  
  if (!data.success || !data.data) {
    notFound();
  }

  const artwork = data.data;

  return (
    <IIIFViewerProvider currentArtworkId={id}>
        <div className={styles.artworkDetailLayout}>
          {/* Left Column - Image */}
          <div className={styles.imageColumn}>
            <Box style={{ width: '100%', overflow: 'hidden' }}>
              {artwork.mainImage?.items && artwork.mainImage.items.length > 0 ? (
                <Image
                  src={`/api/zetcom-images/${artwork.mainImage.items[0].thumbnails[0].sizes.extraLargeUri}`}
                  alt={artwork.title || 'Artwork'}
                  style={{
                    width: '100%',
                    height: 'auto',
                    maxHeight: 'calc(100vh - 32px)',
                    objectFit: 'contain',
                    maxWidth: '100%',
                  }}
                />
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
            <Group justify="space-between" align="center">
                <BackButton href={decodeURIComponent(backUrl)} />
                <Group gap="xs">
                  <FavoriteButton
                    artworkId={id}
                    size="md"
                    variant="default"
                    className={styles.glassButton}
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
              <Title c="gray.8" darkHidden fw={600}>
                {artwork.title || 'Kein Titel'}
              </Title>
              <Title c="gray.2" lightHidden fw={600}>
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
                    <>
                      <Text
                        size="sm"
                        c="gray.7"
                        darkHidden
                        style={{ marginBottom: '8px' }}
                        ta="right"
                      >
                        {artwork.currentLocationDetail?.location}
                      </Text>
                      <Text
                        size="sm"
                        c="gray.3"
                        lightHidden
                        style={{ marginBottom: '8px' }}
                        ta="right"
                      >
                        {artwork.currentLocationDetail?.location}
                      </Text>
                    </>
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

              {/* Chat Container */}
              <ArtworkChatContainer 
                artworkId={id}
                artworkTitle={artwork.title}
              />
            </Box>
          </div>
        </div>
    </IIIFViewerProvider>
  );
}
