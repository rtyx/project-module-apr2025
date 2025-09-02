'use client';

import {
  Box,
  Code,
  Divider,
  Group,
  Image,
  Space,
  Text,
  Title,
} from '@mantine/core';
import { IconChevronDown, IconEye, IconEyeOff } from '@tabler/icons-react';
import { notFound } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { usePageTitle } from '@/app/lib/hooks/use-page-title';
import { ArtworkChatContainer } from '@/app/ui/artworks/artwork-chat-container';
import { ArtworkContentDescriptions } from '@/app/ui/artworks/artwork-content-descriptions';
import { ArtworkDetailAttribute } from '@/app/ui/artworks/artwork-detail-attribute';
import { ArtworkPeopleList } from '@/app/ui/artworks/artwork-people-list';
import { ArtworkProvenance } from '@/app/ui/artworks/artwork-provenance';
import { FavoriteButton } from '@/app/ui/artworks/favorite-button';
import { IIIFViewerButton } from '@/app/ui/artworks/iiif-viewer-button';
import { IIIFViewerProvider } from '@/app/ui/artworks/iiif-viewer-provider';
import { BackButton } from '@/app/ui/button';
import { ArtworkDetailSkeleton } from '@/app/ui/skeletons';
import { useMantineColorScheme } from '@mantine/core';

import styles from './artwork-detail.module.css';

interface PageProps {
  params: Promise<{ id: string; lang: string }>;
  searchParams: Promise<{ backUrl?: string }>;
}

export default function ArtworkDetail({ params, searchParams }: PageProps) {
  const { t } = useTranslations();
  const { colorScheme } = useMantineColorScheme();
  const [artwork, setArtwork] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [resolvedParams, setResolvedParams] = useState<{
    id: string;
    lang: string;
  } | null>(null);
  const [resolvedSearchParams, setResolvedSearchParams] = useState<{
    backUrl?: string;
  } | null>(null);

  useEffect(() => {
    async function fetchArtwork() {
      try {
        const resolvedParamsValue = await params;
        const resolvedSearchParamsValue = await searchParams;
        const { id, lang } = resolvedParamsValue;
        const { backUrl = '/artworks' } = resolvedSearchParamsValue;

        setResolvedParams(resolvedParamsValue);
        setResolvedSearchParams(resolvedSearchParamsValue);

        // Fetch artwork data
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/${lang}/artworks/${id}`
        );

        if (!response.ok) {
          setError(true);
          return;
        }

        const data = await response.json();

        if (!data.success || !data.data) {
          setError(true);
          return;
        }

        setArtwork(data.data);
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    fetchArtwork();
  }, [params, searchParams]);

  if (loading || !resolvedParams || !resolvedSearchParams) {
    return <ArtworkDetailSkeleton />;
  }

  if (error || !artwork) {
    notFound();
  }

  const { id } = resolvedParams;
  const { backUrl = '/artworks' } = resolvedSearchParams;

  // Generate dynamic title
  const getPageTitle = () => {
    if (!artwork) return `${t('navigation.artworks', 'Sammlung')} - KUNSTHAUS Zürich`;
    
    const title = artwork.title || t('artworks.detail.noTitle', 'Unbekannter Titel');
    const artist = artwork.personRef?.items?.[0]?.name || '';
    
    if (artist) {
      return `${title} ${t('common.by', 'von')} ${artist} - KUNSTHAUS Zürich`;
    }
    return `${title} - KUNSTHAUS Zürich`;
  };

  usePageTitle(getPageTitle());

  return (
    <IIIFViewerProvider currentArtworkId={id}>
      <div className={styles.artworkDetailLayout}>
        {/* Left Column - Image */}
        <div className={styles.imageColumn}>
          <Box style={{ width: '100%', overflow: 'hidden' }}>
            {artwork.multimediaMainImageRef?.items &&
            artwork.multimediaMainImageRef.items.length > 0 ? (
              <Image
                src={`/api/zetcom-images/${artwork.multimediaMainImageRef.items[0].thumbnails[0].sizes.extraLargeUri}`}
                alt={artwork.title || t('artworks.detail.noTitle')}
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
                <Text c="dimmed">{t('artworks.detail.noImage')}</Text>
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
                {artwork.multimediaMainImageRef?.totalSizeLnu &&
                  artwork.multimediaMainImageRef.totalSizeLnu > 0 && (
                    <IIIFViewerButton
                      artworkId={id}
                      size="md"
                      variant="default"
                      className={styles.glassButton}
                      showTooltip={true}
                      tooltipLabel={t('artworks.detail.highResolutionView')}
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
              {artwork.title || t('artworks.detail.noTitle')}
            </Title>
            <Title c="gray.2" lightHidden fw={600}>
              {artwork.title || t('artworks.detail.noTitle')}
            </Title>
            {/* Date */}
            {artwork.date}
            <Space h={8}></Space>

            {/* People and Display Status */}
            <Group gap="xl" align="flex-start">
              {/* Left Column - People */}
              <Box style={{ flex: 1 }}>
                {artwork.personRef?.items &&
                  artwork.personRef.items.length > 0 && (
                    <ArtworkPeopleList people={artwork.personRef.items} />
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
                        {t('artworks.detail.onDisplay')}
                      </Text>
                    </>
                  ) : (
                    <>
                      <IconEyeOff
                        size={16}
                        color="var(--mantine-color-gray-5)"
                      />
                      <Text size="xs" c="gray.5" fw={500}>
                        {t('artworks.detail.notOnDisplay')}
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
                      {artwork.currentLocation.location}
                    </Text>
                    <Text
                      size="sm"
                      c="gray.3"
                      lightHidden
                      style={{ marginBottom: '8px' }}
                      ta="right"
                    >
                      {artwork.currentLocation.location}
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
                label={t('artworks.detail.furtherTitles')}
                value={artwork.titleFurther}
              ></ArtworkDetailAttribute>
            )}

            {/* Medium */}
            {artwork.materialTechnique && (
              <ArtworkDetailAttribute
                label={t('artworks.detail.medium')}
                value={artwork.materialTechnique}
              ></ArtworkDetailAttribute>
            )}

            {/* Dimensions */}
            {artwork.dimensions && (
              <ArtworkDetailAttribute
                label={t('artworks.detail.dimensions')}
                value={artwork.dimensions}
              ></ArtworkDetailAttribute>
            )}

            {/* Duration (if applicable) */}
            {artwork.duration && (
              <ArtworkDetailAttribute
                label={t('artworks.detail.duration')}
                value={artwork.duration}
              ></ArtworkDetailAttribute>
            )}

            {/* Inventory Number */}
            {artwork.inventoryNumber && (
              <ArtworkDetailAttribute
                label={t('artworks.detail.inventoryNumber')}
                value={artwork.inventoryNumber}
              ></ArtworkDetailAttribute>
            )}

            {/* Creditline */}
            {artwork.creditline && (
              <ArtworkDetailAttribute
                label={t('artworks.detail.creditline')}
                value={artwork.creditline}
              ></ArtworkDetailAttribute>
            )}

            {/* Show More Details Link */}
            {(artwork.inscription ||
              artwork.otherNumber ||
              artwork.acquisitionYear ||
              (artwork.ownership && artwork.ownership.length > 0) ||
              artwork.provenanceCategory ||
              artwork.provenanceLit ||
              artwork.aboutProvenance ||
              artwork.literature ||
              artwork.contentDescription) && (
              <Box mt="md" mb="xs">
                <Text
                  onClick={() => setShowMoreDetails(!showMoreDetails)}
                  style={{
                    cursor: 'pointer',
                    color: colorScheme === 'dark' ? '#C1C2C5' : '#5C5F66',
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    userSelect: 'none',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.color =
                      colorScheme === 'dark' ? '#E9ECEF' : '#373A40';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.color =
                      colorScheme === 'dark' ? '#C1C2C5' : '#5C5F66';
                  }}
                >
                  {showMoreDetails
                    ? t('common.showLess')
                    : t('common.showMore')}
                  <IconChevronDown
                    size={16}
                    style={{
                      transform: showMoreDetails
                        ? 'rotate(180deg)'
                        : 'rotate(0deg)',
                      transition: 'transform 0.2s ease',
                    }}
                  />
                </Text>
              </Box>
            )}

            {/* Additional Details Section */}
            {showMoreDetails && (
              <>
                {/* Signature/Inscription */}
                {artwork.inscription && (
                  <ArtworkDetailAttribute
                    label={t('artworks.detail.signatureInscription')}
                    value={artwork.inscription}
                  ></ArtworkDetailAttribute>
                )}

                {/* Divider */}
                <Divider my="md" />

                {/* Other Number */}
                {artwork.otherNumber && (
                  <ArtworkDetailAttribute
                    label={t('artworks.detail.otherNumber')}
                    value={artwork.otherNumber}
                  ></ArtworkDetailAttribute>
                )}

                {/* Acquisition Year */}
                {artwork.acquisitionYear && (
                  <ArtworkDetailAttribute
                    label={t('artworks.detail.acquisitionYear')}
                    value={artwork.acquisitionYear}
                  ></ArtworkDetailAttribute>
                )}

                {/* Provenance */}
                {artwork.ownership && artwork.ownership.length > 0 && (
                  <ArtworkProvenance ownership={artwork.ownership} />
                )}

                {/* Provenance Status */}
                {artwork.provenanceCategory && (
                  <ArtworkDetailAttribute
                    label={t('artworks.detail.provenanceStatus')}
                    value={artwork.provenanceCategory}
                  ></ArtworkDetailAttribute>
                )}

                {/* Provenance Literature */}
                {artwork.provenanceLit && (
                  <ArtworkDetailAttribute
                    label={t('artworks.detail.provenanceLiterature')}
                    value={artwork.provenanceLit}
                  ></ArtworkDetailAttribute>
                )}

                {/* About Provenience */}
                {artwork.aboutProvenance && (
                  <ArtworkDetailAttribute
                    label={t('artworks.detail.aboutProvenance')}
                    value={artwork.aboutProvenance}
                  ></ArtworkDetailAttribute>
                )}

                {/* Divider */}
                <Divider my="md" />

                {/* Literature */}
                {artwork.literature && (
                  <ArtworkDetailAttribute
                    label={t('artworks.detail.generalLiterature')}
                    value={artwork.literature}
                  ></ArtworkDetailAttribute>
                )}

                {/* Divider */}
                <Divider my="md" />

                {/* Note: Category and Systematics fields are not available in the new interface */}

                {/* Content Descriptions */}
                {artwork.contentDescription && (
                  <ArtworkContentDescriptions
                    contentDescription={artwork.contentDescription}
                  />
                )}
              </>
            )}

            {/* Chat Container */}
            <ArtworkChatContainer artworkId={id} artworkTitle={artwork.title} />
          </Box>
        </div>
      </div>
      </IIIFViewerProvider>
  );
}
