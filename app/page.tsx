'use client';

import { CloudBackground } from '@/app/ui/artworks/cloud-background';
import { IIIFViewerProvider } from '@/app/ui/artworks/iiif-viewer-provider';
import {
  FavoritesSection,
  Footer,
  HeroImage,
  HeroSection,
  ThemesGrid,
} from '@/app/ui/homepage';

export default function Homepage() {
  return (
    <CloudBackground artworkId="569" opacity={0.3} blur={true}>
      <IIIFViewerProvider>
        <HeroImage artworkId={569} />
        <HeroSection />
        <main>
          <FavoritesSection />
          <ThemesGrid />
        </main>
        <Footer />
      </IIIFViewerProvider>
    </CloudBackground>
  );
}
