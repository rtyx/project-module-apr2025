'use client';

import { 
  NavigationHeader, 
  HeroImage,
  HeroSection, 
  FavoritesSection,
  ThemesGrid, 
  Footer 
} from '@/app/ui/homepage';
import { ColorCloudBackground } from '@/app/ui/artworks/color-cloud-background';
import { useState, useEffect } from 'react';

export default function Homepage() {
  const [heroImageUrl, setHeroImageUrl] = useState<string | undefined>(undefined);

  // Fetch the hero artwork to get its image URL for the background
  useEffect(() => {
    fetch('/api/artworks/569')
      .then(response => response.json())
      .then(data => {
        if (data.artwork?.imageUrl) {
          setHeroImageUrl(data.artwork.imageUrl);
        }
      })
      .catch(error => {
        console.error('Failed to fetch hero artwork:', error);
      });
  }, []);

  return (
    <ColorCloudBackground imageUrl={heroImageUrl}>
      <NavigationHeader />
      <HeroImage artworkId={569} />
      <HeroSection />
      <main>
        <FavoritesSection />
        <ThemesGrid />
      </main>
      <Footer />
    </ColorCloudBackground>
  );
}
