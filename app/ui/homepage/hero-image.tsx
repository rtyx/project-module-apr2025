'use client';

import { Artwork } from '@/app/lib/clean-models';
import { Box, Container, Image, Text } from '@mantine/core';
import { useEffect, useState } from 'react';
import classes from './hero-image.module.css';

interface HeroImageProps {
  artworkId: number;
}

export function HeroImage({ artworkId }: HeroImageProps) {
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch the artwork to get the current signed URL and metadata
    fetch(`/api/artworks/${artworkId}`)
      .then(response => response.json())
      .then(data => {
        if (data.success && data.data) {
          setArtwork(data.data);
        }
        setLoading(false);
      })
      .catch(error => {
        console.error('Failed to fetch artwork:', error);
        setLoading(false);
      });
  }, [artworkId]);

  if (loading) {
    return (
      <Box className={classes.heroContainer}>
        <Box className={classes.heroImagePlaceholder} />
      </Box>
    );
  }

  // Generate attribution text from artwork data
  const generateAttribution = (artwork: Artwork) => {
    const parts = [];

    if (artwork.people?.items && artwork.people.items.length > 0) {
      parts.push(artwork.people.items[0].label);
    }

    if (artwork.title) {
      parts.push(artwork.title);
    }

    if (artwork.date) {
      parts.push(artwork.date);
    }

    if (artwork.creditline) {
      parts.push(artwork.creditline);
    }

    return parts.join(' / ');
  };

  return (
    <Box>
      <Box className={classes.heroContainer}>
        <Image
          src={
            '/api/zetcom-images/' +
            artwork?.mainImage?.items?.[0]?.thumbnails?.[0]?.sizes
              ?.extraLargeUri
          }
          alt={
            artwork
              ? `${artwork.people?.items?.[0]?.label}, ${artwork.title}, ${artwork.date}`
              : 'Kunsthaus Zürich'
          }
          className={classes.heroImage}
          fallbackSrc="https://placehold.co/1200x400/f8f9fa/6c757d?text=Kunsthaus+Zürich"
        />
      </Box>
      {artwork && (
        <Box className={classes.attributionContainer}>
          <Container size="lg">
            <Text
              size="xs"
              c="dimmed"
              className={classes.attribution}
              ta="right"
            >
              {generateAttribution(artwork)}
            </Text>
          </Container>
        </Box>
      )}
    </Box>
  );
}
