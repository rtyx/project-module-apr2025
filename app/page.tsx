'use client';

import { 
  HeroImage,
  HeroSection, 
  FavoritesSection,
  ThemesGrid, 
  Footer 
} from '@/app/ui/homepage';
import { ColorCloudBackground } from '@/app/ui/artworks/color-cloud-background';
import { Header } from '@/app/ui/header';
import { AppShell, useMantineColorScheme } from '@mantine/core';
import { HEADER_HEIGHT } from '@/app/const';
import { useState, useEffect } from 'react';

export default function Homepage() {
  const [heroImageUrl, setHeroImageUrl] = useState<string | undefined>(undefined);
  const { colorScheme } = useMantineColorScheme();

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

  const isLight = colorScheme === 'light';

  return (
    <ColorCloudBackground imageUrl={heroImageUrl}>
      <AppShell header={{height: HEADER_HEIGHT}} padding={0}>
        <AppShell.Header style={{
          background: isLight
            ? 'rgba(255, 255, 255, 0.7)'
            : 'rgba(26, 27, 30, 0.7)',
          backdropFilter: 'blur(20px) saturate(150%)',
          WebkitBackdropFilter: 'blur(20px) saturate(150%)',
          borderBottom: isLight
            ? '1px solid rgba(0, 0, 0, 0.1)'
            : '1px solid rgba(255, 255, 255, 0.15)',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <Header />
        </AppShell.Header>

        <AppShell.Main style={{ background: 'transparent' }}>
          <HeroImage artworkId={569} />
          <HeroSection />
          <main>
            <FavoritesSection />
            <ThemesGrid />
          </main>
          <Footer />
        </AppShell.Main>
      </AppShell>
    </ColorCloudBackground>
  );
}
