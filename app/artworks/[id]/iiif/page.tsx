'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Container,
  Box,
  Group,
  ActionIcon,
  Text,
  Title,
  LoadingOverlay,
  Alert,
  Stack
} from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { IIIFViewer } from '@/app/ui/artworks/iiif-viewer';
import styles from './iiif-page.module.css';

// Use the inferred type from Prisma operations
type Artwork = Awaited<ReturnType<typeof import('@/app/lib/artworks').getArtwork>>;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ArtworkIIIFViewer({ params }: PageProps) {
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [id, setId] = useState<string>('');
  const [viewerHeight, setViewerHeight] = useState(600);
  const searchParams = useSearchParams();

  const backUrl = searchParams.get('backUrl') || `/artworks/${id}`;

  useEffect(() => {
    const getParams = async () => {
      const { id: artworkId } = await params;
      setId(artworkId);
    };
    getParams();
  }, [params]);

  useEffect(() => {
    if (!id) return;

    const fetchArtwork = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/artworks/${id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch artwork');
        }

        const data = await response.json();
        if (data.artwork) {
          setArtwork(data.artwork);
        } else {
          setError('Artwork not found');
        }
      } catch (err) {
        console.error('Failed to fetch artwork:', err);
        setError('Failed to load artwork');
      } finally {
        setLoading(false);
      }
    };

    fetchArtwork();
  }, [id]);

  // Set viewer height to full viewport
  useEffect(() => {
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
  }, []);

  if (loading) {
    return (
      <Container size="xl" className={styles.loadingContainer}>
        <LoadingOverlay visible={true} overlayProps={{ backgroundOpacity: 0.8 }} />
      </Container>
    );
  }

  if (error || !artwork) {
    return (
      <Container size="xl" py="xl">
        <Group mb="md">
          <Link href={decodeURIComponent(backUrl)}>
            <ActionIcon variant="default">
              <IconArrowLeft />
            </ActionIcon>
          </Link>
          <Text size="sm" c="dimmed">Back to artwork</Text>
        </Group>
        <Alert color="red" title="Error Loading IIIF Viewer">
          <Stack gap="sm">
            <Text>{error || 'Artwork not found'}</Text>
            <Text size="sm" c="dimmed">
              Please check the browser console for more details and try refreshing the page.
            </Text>
          </Stack>
        </Alert>
      </Container>
    );
  }

  if (!artwork.multimediaReference) {
    return (
      <Container size="xl" py="xl">
        <Group mb="md">
          <Link href={decodeURIComponent(backUrl)}>
            <ActionIcon variant="default">
              <IconArrowLeft />
            </ActionIcon>
          </Link>
          <Text size="sm" c="dimmed">Back to artwork</Text>
        </Group>
        <Alert color="yellow" title="No High-Resolution Image Available">
          This artwork doesn't have a high-resolution image available for IIIF viewing.
        </Alert>
      </Container>
    );
  }

  return (
    <Box className={styles.fullscreenContainer}>
      {/* Combined Back Button and Title */}
      <Box className={styles.topLeftOverlay}>
        <Group gap="md" align="flex-start">
          <Link href={decodeURIComponent(backUrl)}>
            <ActionIcon variant="transparent" size="lg" className={styles.backButtonIcon}>
              <IconArrowLeft size={24} />
            </ActionIcon>
          </Link>
          <Stack gap={4}>
            <Text size="sm" fw={600} className={styles.titleText}>
              {artwork.title || 'Untitled'}
            </Text>
            {artwork.personsDisplay && (
              <Text size="xs" className={styles.artistText}>
                {artwork.personsDisplay}
              </Text>
            )}
          </Stack>
        </Group>
      </Box>

      {/* Full Screen IIIF Viewer */}
      <IIIFViewer 
        artworkId={id}
        title={artwork.title || 'Untitled'}
        height={viewerHeight}
        showControls={true}
        showFullscreenButton={false} // Already fullscreen
        fallbackImageUrl={artwork.imageUrl || undefined}
        forceFullscreenStyle={true}
      />
    </Box>
  );
}
