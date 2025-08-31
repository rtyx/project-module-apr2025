'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { apiLogger } from '@/app/lib/logger';
import { buildApiUrl, getSafeLocale } from '@/app/lib/utils/api-url';
import type { Artwork } from '@/app/types/artwork';
import type { ArtworkResponse, ErrorResponse } from '@/app/types/api-responses';
import {
  ActionIcon,
  Alert,
  Box,
  Group,
  LoadingOverlay,
  Modal,
  Stack,
  Text,
} from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { IIIFViewer } from './iiif-viewer';
import styles from './iiif-viewer-modal.module.css';

interface IIIFViewerModalProps {
  opened: boolean;
  onClose: () => void;
  artworkId: string | number;
}

// Type guard for checking if artwork has high resolution image
function hasHighResolutionImage(artwork: Artwork): boolean {
  return Boolean(
    artwork.multimediaMainImageRef &&
      artwork.multimediaMainImageRef.items &&
      artwork.multimediaMainImageRef.items.length > 0
  );
}

export function IIIFViewerModal({
  opened,
  onClose,
  artworkId,
}: IIIFViewerModalProps) {
  const { locale } = useTranslations();
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewerHeight, setViewerHeight] = useState(600);

  useEffect(() => {
    if (!opened || !artworkId) return;

    const fetchArtwork = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          buildApiUrl(`artworks/${artworkId}`, getSafeLocale(locale))
        );
        if (!response.ok) {
          throw new Error('Failed to fetch artwork');
        }

        const data = (await response.json()) as ArtworkResponse | ErrorResponse;

        // Type guard to check if it's an error response
        if ('error' in data) {
          setError(data.error);
        } else if (data.data) {
          // API returns data in data.data structure
          setArtwork(data.data);
        } else {
          setError('Artwork not found');
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Unknown error';
        apiLogger.error(
          {
            error: errorMessage,
            artworkId,
            locale,
          },
          'Failed to fetch artwork for IIIF viewer'
        );
        setError('Failed to load artwork');
      } finally {
        setLoading(false);
      }
    };

    fetchArtwork();
  }, [opened, artworkId, locale]);

  // Set viewer height to full viewport
  useEffect(() => {
    if (!opened) return;

    const updateHeight = () => {
      if (typeof window !== 'undefined') {
        setViewerHeight(window.innerHeight); // Full viewport height
      }
    };

    // Set initial height
    updateHeight();

    // Update on resize
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', updateHeight);
      return () => window.removeEventListener('resize', updateHeight);
    }

    // Return undefined explicitly for SSR case
    return undefined;
  }, [opened]);

  const handleClose = () => {
    setArtwork(null);
    setLoading(true);
    setError(null);
    onClose();
  };

  if (loading) {
    return (
      <Modal
        opened={opened}
        onClose={handleClose}
        size="100%"
        centered
        fullScreen
        closeOnClickOutside={false}
        closeOnEscape={true}
        withCloseButton={false}
        overlayProps={{
          backgroundOpacity: 0,
          blur: 0,
        }}
        classNames={{
          content: styles.modalContent,
          body: styles.modalBody,
        }}
      >
        <Box className={styles.loadingContainer}>
          <LoadingOverlay
            visible={true}
            overlayProps={{ backgroundOpacity: 0.8 }}
          />
        </Box>
      </Modal>
    );
  }

  if (error || !artwork) {
    return (
      <Modal
        opened={opened}
        onClose={handleClose}
        size="100%"
        centered
        fullScreen
        closeOnClickOutside={false}
        closeOnEscape={true}
        withCloseButton={false}
        overlayProps={{
          backgroundOpacity: 0,
          blur: 0,
        }}
        classNames={{
          content: styles.modalContent,
          body: styles.modalBodyError,
        }}
      >
        <Box className={styles.errorContainer}>
          <Group mb="md">
            <ActionIcon
              variant="transparent"
              size="lg"
              className={styles.closeButtonIcon}
              onClick={handleClose}
            >
              <IconX size={24} />
            </ActionIcon>
            <Text size="sm" c="dimmed">
              Close
            </Text>
          </Group>
          <Alert color="red" title="Error Loading IIIF Viewer">
            <Stack gap="sm">
              <Text>{error || 'Artwork not found'}</Text>
              <Text size="sm" c="dimmed">
                Please check the browser console for more details and try
                refreshing the page.
              </Text>
            </Stack>
          </Alert>
        </Box>
      </Modal>
    );
  }

  // Check if we have multimedia items with high-resolution images
  const hasHighResImage = hasHighResolutionImage(artwork);

  if (!hasHighResImage) {
    return (
      <Modal
        opened={opened}
        onClose={handleClose}
        size="100%"
        centered
        fullScreen
        closeOnClickOutside={false}
        closeOnEscape={true}
        withCloseButton={false}
        overlayProps={{
          backgroundOpacity: 0,
          blur: 0,
        }}
        classNames={{
          content: styles.modalContent,
          body: styles.modalBodyError,
        }}
      >
        <Box className={styles.noImageContainer}>
          <Group mb="md">
            <ActionIcon
              variant="transparent"
              size="lg"
              className={styles.closeButtonIcon}
              onClick={handleClose}
            >
              <IconX size={24} />
            </ActionIcon>
            <Text size="sm" c="dimmed">
              Schließen
            </Text>
          </Group>
          <Alert
            color="yellow"
            title="Keine hochauflösende Abbildung verfügbar"
          >
            Für dieses Kunstwerk ist keine hochauflösende Abbildung für die
            IIIF-Ansicht verfügbar.
          </Alert>
        </Box>
      </Modal>
    );
  }

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      size="100%"
      centered
      fullScreen
      closeOnClickOutside={false}
      closeOnEscape={true}
      withCloseButton={false}
      overlayProps={{
        backgroundOpacity: 0,
        blur: 0,
      }}
      classNames={{
        content: styles.modalContent,
        body: styles.modalBody,
      }}
    >
      <Box className={styles.fullscreenContainer}>
        {/* Combined Close Button and Title */}
        <Box className={styles.topLeftOverlay}>
          <Group gap="md" align="flex-start">
            <ActionIcon
              variant="transparent"
              size="lg"
              className={styles.closeButtonIcon}
              onClick={handleClose}
            >
              <IconX size={24} />
            </ActionIcon>
            <Stack gap={4}>
              <Text size="sm" fw={600} className={styles.titleText}>
                {artwork.title || 'Untitled'}
              </Text>
              {artwork.personRef && (
                <Text size="xs" className={styles.artistText}>
                  {artwork.personRef.items
                    ?.map(person => person.linkLabel)
                    .join(', ')}
                </Text>
              )}
            </Stack>
          </Group>
        </Box>

        {/* Full Screen IIIF Viewer */}
        <IIIFViewer
          artworkId={artworkId.toString()}
          title={artwork.title || 'Untitled'}
          height={viewerHeight}
          showControls={true}
          showFullscreenButton={false} // Already fullscreen
          fallbackImageUrl={
            artwork.multimediaMainImageRef?.items?.[0]?.thumbnails?.[0]?.sizes
              ?.extraLargeUri
              ? `/api/zetcom-images/${artwork.multimediaMainImageRef.items[0].thumbnails[0].sizes.extraLargeUri}`
              : undefined
          }
          forceFullscreenStyle={true}
        />
      </Box>
    </Modal>
  );
}
