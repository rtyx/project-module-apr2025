'use client';

import { Box, Image, Text, Container } from '@mantine/core';
import { useState, useEffect } from 'react';
import classes from './hero-image.module.css';

interface HeroImageProps {
  artworkId: number;
}

interface Artwork {
  imageUrl: string;
  title: string;
  date: string;
  credit: string;
  personsDisplay: string;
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

    if (artwork.personsDisplay) {
      parts.push(artwork.personsDisplay);
    }

    if (artwork.title) {
      parts.push(artwork.title);
    }

    if (artwork.date) {
      parts.push(artwork.date);
    }

    if (artwork.credit) {
      parts.push(artwork.credit);
    }

    return parts.join(' / ');
  };

  return (
    <Box>
      <Box className={classes.heroContainer}>
        <Image
          src={artwork?.imageUrl}
          alt={
            artwork
              ? `${artwork.personsDisplay}, ${artwork.title}, ${artwork.date}`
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
