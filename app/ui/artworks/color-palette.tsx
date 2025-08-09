'use client';

import { Box, Group, Text, useMantineColorScheme } from '@mantine/core';
import { useEffect, useState } from 'react';
import styles from './color-palette.module.css';

interface Color {
  r: number;
  g: number;
  b: number;
}

interface ColorPaletteProps {
  artworkId: string;
}

export function ColorPalette({ artworkId }: ColorPaletteProps) {
  const [colors, setColors] = useState<Color[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { colorScheme } = useMantineColorScheme();

  useEffect(() => {
    const fetchColors = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`/api/artworks/${artworkId}/colors`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch colors');
        }
        
        const data = await response.json();
        setColors(data.colors || []);
      } catch (err) {
        console.error('Failed to fetch artwork colors:', err);
        setError(err instanceof Error ? err.message : 'Failed to load colors');
      } finally {
        setLoading(false);
      }
    };

    if (artworkId) {
      fetchColors();
    }
  }, [artworkId]);

  if (loading) {
    return (
      <Group gap="xs" align="center">
        <Text 
          size="sm" 
          style={{ color: colorScheme === 'dark' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)' }}
        >
          Farben werden extrahiert...
        </Text>
      </Group>
    );
  }

  if (error || colors.length === 0) {
    return null; // Don't show anything if there's an error or no colors
  }

  return (
    <Group gap="xs" align="center">
      <Text 
        size="sm" 
        style={{ 
          color: colorScheme === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.8)',
          fontWeight: 500 
        }}
      >
        Dominante Farben:
      </Text>
      <Group gap={4}>
        {colors.map((color, index) => (
          <Box
            key={index}
            className={styles.colorBox}
            style={{
              backgroundColor: `rgb(${color.r}, ${color.g}, ${color.b})`,
              border: colorScheme === 'dark' 
                ? '1px solid rgba(255,255,255,0.2)' 
                : '1px solid rgba(0,0,0,0.1)'
            }}
            title={`RGB(${color.r}, ${color.g}, ${color.b})`}
          />
        ))}
      </Group>
    </Group>
  );
}
