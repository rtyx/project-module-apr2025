'use client';

import {
  HeroImage,
  HeroSection,
  FavoritesSection,
  ThemesGrid,
  Footer,
} from '@/app/ui/homepage';
import { IIIFViewerProvider } from '@/app/ui/artworks/iiif-viewer-provider';

import { Sidebar } from '@/app/ui/sidebar';
import { AppShell, useMantineColorScheme } from '@mantine/core';
import { SIDEBAR_WIDTH, SIDEBAR_GAP } from '@/app/const';
import { CloudBackground } from '@/app/ui/artworks/cloud-background';

export default function Homepage() {
  const { colorScheme } = useMantineColorScheme();
  const isLight = colorScheme === 'light';

  return (
    <CloudBackground artworkId="569" opacity={0.3} blur={true}>
      <AppShell
        navbar={{
          width: SIDEBAR_WIDTH,
          breakpoint: 'md',
          collapsed: { mobile: true },
        }}
        padding={0}
        style={
          {
            '--sidebar-width': `${SIDEBAR_WIDTH}px`,
            '--sidebar-gap': `${SIDEBAR_GAP}px`,
          } as React.CSSProperties
        }
      >
        <AppShell.Navbar
          style={{
            background: isLight
              ? 'rgba(255, 255, 255, 0.7)'
              : 'rgba(26, 27, 30, 0.7)',
            backdropFilter: 'blur(20px) saturate(150%)',
            WebkitBackdropFilter: 'blur(20px) saturate(150%)',
            border: 'none',
          }}
        >
          <Sidebar />
        </AppShell.Navbar>

        <AppShell.Main style={{ background: 'transparent' }}>
          <IIIFViewerProvider>
            <HeroImage artworkId={569} />
            <HeroSection />
            <main>
              <FavoritesSection />
              <ThemesGrid />
            </main>
            <Footer />
          </IIIFViewerProvider>
        </AppShell.Main>
      </AppShell>
    </CloudBackground>
  );
}
