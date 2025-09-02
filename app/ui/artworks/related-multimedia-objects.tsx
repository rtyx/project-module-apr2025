'use client';

import type { Artwork } from '@/app/types/artwork';
import { Box, Text, Title } from '@mantine/core';
import { useEffect, useState } from 'react';
import { ArtworkCard, type ArtworkCardArtwork } from './artwork-card';
import styles from './related-multimedia-objects.module.css';

// Transform Artwork to ArtworkCardArtwork
function transformToArtworkCard(artwork: Artwork): ArtworkCardArtwork {
  return {
    id: artwork.id,
    title: artwork.title,
    imageUrl:
      artwork.multimediaMainImageRef?.items?.[0]?.thumbnails?.[0]?.sizes
        ?.mediumUri || null,
    personsDisplay: artwork.personList,
    movements: [], // Movements not available in full Artwork type
    date: artwork.date,
    materialTechnique: artwork.materialTechnique,
    objectNumber: artwork.objectNumber,
  };
}

interface MultimediaObjectReference {
  id: number;
  objectId: number;
  mulObjectId: string;
  mulOnlineBoo: string | null;
  referenceType: string;
  itemCount: number;
  sampleThumbnailUri: string | null;
  lastModified: Date | null;
  originalData: any;
}

interface RelatedMultimediaObjectsProps {
  multimediaObjectReferences: MultimediaObjectReference[];
}

export function RelatedMultimediaObjects({
  multimediaObjectReferences,
}: RelatedMultimediaObjectsProps) {
  const [relatedArtworks, setRelatedArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (
      !multimediaObjectReferences ||
      multimediaObjectReferences.length === 0
    ) {
      return;
    }

    const fetchRelatedArtworks = async () => {
      setLoading(true);
      try {
        // Extract the mulObjectIds - these are actually artwork IDs
        const artworkIds = multimediaObjectReferences.map(
          ref => ref.mulObjectId
        );

        // Fetch the specific artworks using the by-ids endpoint
        const response = await fetch(
          `/api/artworks/by-ids?ids=${artworkIds.join(',')}&imgSize=400`
        );
        if (response.ok) {
          const data = await response.json();
          setRelatedArtworks(data.artworks);
        }
      } catch (error) {
        console.error('Error fetching related artworks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRelatedArtworks();
  }, [multimediaObjectReferences]);

  if (!multimediaObjectReferences || multimediaObjectReferences.length === 0) {
    return null;
  }

  if (loading) {
    return (
      <Box className={styles.container}>
        <Title order={3} size="h4" mb="md">
          Verwandte Objekte ({multimediaObjectReferences.length})
        </Title>
        <Text>Loading related artworks...</Text>
      </Box>
    );
  }

  if (relatedArtworks.length === 0) {
    return (
      <Box className={styles.container}>
        <Title order={3} size="h4" mb="md">
          Verwandte Objekte ({multimediaObjectReferences.length})
        </Title>
        <Text>No related artworks found.</Text>
      </Box>
    );
  }

  // Split artworks into two columns for masonry layout
  const column1: Artwork[] = [];
  const column2: Artwork[] = [];

  relatedArtworks.forEach((artwork, index) => {
    if (index % 2 === 0) {
      column1.push(artwork);
    } else {
      column2.push(artwork);
    }
  });

  return (
    <Box className={styles.container}>
      <Title order={3} size="h4" mb="md">
        Verwandte Objekte ({multimediaObjectReferences.length})
      </Title>

      <Box className={styles.masonry}>
        <Box className={styles.column}>
          {column1.map(artwork => (
            <Box key={artwork.id} className={styles.item}>
              <ArtworkCard
                artwork={transformToArtworkCard(artwork)}
                showArtistName={false}
              />
            </Box>
          ))}
        </Box>
        <Box className={styles.column}>
          {column2.map(artwork => (
            <Box key={artwork.id} className={styles.item}>
              <ArtworkCard
                artwork={transformToArtworkCard(artwork)}
                showArtistName={false}
              />
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
