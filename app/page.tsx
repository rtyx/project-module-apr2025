'use client';

import { 
  HeroImage,
  HeroSection, 
  FavoritesSection,
  ThemesGrid, 
  Footer 
} from '@/app/ui/homepage';

import { Header } from '@/app/ui/header';
import { AppShell, useMantineColorScheme } from '@mantine/core';
import { HEADER_HEIGHT } from '@/app/const';
import { CloudBackground } from '@/app/ui/artworks/cloud-background';

export default function Homepage() {
  const { colorScheme } = useMantineColorScheme();
  const isLight = colorScheme === 'light';

  return (
    <CloudBackground artworkId="569" opacity={0.3} blur={true}>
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
    </CloudBackground>
  );
}
