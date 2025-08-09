'use client';

import { useEffect, useState, useMemo } from 'react';
import styles from './color-cloud-background.module.css';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

interface ColorCloudBackgroundProps {
  imageUrl?: string;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Generate a simple hash from string for consistent seeding
 */
function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

/**
 * Seeded random number generator for consistent results
 */
function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/**
 * Generate static blob gradient from color palette
 */
function makeStaticBlobGradient(palette: RGB[], imageUrl: string): string {
  // Return transparent background if no colors available
  if (!palette || palette.length === 0) {
    return 'transparent';
  }
  
  const seed = imageUrl ? simpleHash(imageUrl) : 12345;
  const rng = mulberry32(seed);
  const blobCount = 4; // Reduced for better performance
  const layers: string[] = [];
  
  for (let i = 0; i < blobCount; i++) {
    const { r, g, b } = palette[i % palette.length];
    // Reduce saturation and opacity for more subtle effect
    const desaturatedR = Math.round(r * 0.7 + 128 * 0.3);
    const desaturatedG = Math.round(g * 0.7 + 128 * 0.3);
    const desaturatedB = Math.round(b * 0.7 + 128 * 0.3);
    const opacity = 0.15 + rng() * 0.15; // Much lower opacity
    const color = `rgba(${desaturatedR},${desaturatedG},${desaturatedB},${opacity})`;
    const x = Math.round(rng() * 100);
    const y = Math.round(rng() * 100);
    const size = 40 + rng() * 60; // Larger blobs for better coverage
    
    layers.push(`radial-gradient(circle at ${x}% ${y}%, ${color} 0%, transparent 70%)`);
  }
  
  return layers.join(',');
}

export function ColorCloudBackground({ 
  imageUrl, 
  className = '',
  children 
}: ColorCloudBackgroundProps) {
  const [palette, setPalette] = useState<RGB[]>([
    { r: 180, g: 180, b: 200 },
    { r: 200, g: 170, b: 190 },
    { r: 190, g: 180, b: 210 },
    { r: 170, g: 190, b: 180 }
  ]);
  const [isLoading, setIsLoading] = useState(true);

  // Generate static background gradient - only changes when imageUrl or palette changes
  const backgroundGradient = useMemo(() => {
    if (!imageUrl) return makeStaticBlobGradient(palette, '');
    return makeStaticBlobGradient(palette, imageUrl);
  }, [palette, imageUrl]);

  // Extract palette from image when imageUrl changes
  useEffect(() => {
    if (!imageUrl) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    const extractColors = async () => {
      try {
        // Extract artwork ID from the imageUrl to call our API
        const urlMatch = imageUrl.match(/img\/(\d+)\.jpg/);
        if (!urlMatch) {
          console.warn('Could not extract artwork ID from image URL:', imageUrl);
          if (!cancelled) {
            setIsLoading(false);
          }
          return;
        }
        
        const artworkId = urlMatch[1];
        const response = await fetch(`/api/artworks/${artworkId}/colors`);
        
        if (response.ok) {
          const data = await response.json();
          if (!cancelled && data.colors && data.colors.length > 0) {
            setPalette(data.colors);
          }
          // If colors array is empty or missing, keep default palette
        } else {
          console.warn(`Failed to fetch colors from API: ${response.status}`);
          // Keep default palette on API error
        }
      } catch (error) {
        console.error('Failed to extract colors from image:', error);
        // Keep default palette on error
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    extractColors();

    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  return (
    <div className={`${styles.wrap} ${className}`}>
      <div 
        className={`${styles.cloud} ${isLoading ? styles.loading : ''}`}
        style={{ backgroundImage: backgroundGradient }}
      />
      <div className={styles.grain}></div>
      {children}
    </div>
  );
}
