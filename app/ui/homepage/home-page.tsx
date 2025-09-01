'use client';

import { CloudBackground } from '@/app/ui/artworks/cloud-background';
import {
  FavoritesSection,
  Footer,
  HeroImage,
  HeroSection,
  ThemesGrid,
} from '@/app/ui/homepage';

export function HomePage() {
  return (
    <CloudBackground artworkId="569" opacity={0.3} blur={true}>
      <HeroImage artworkId={569} />
      <HeroSection />
      <main>
        <FavoritesSection />
        <ThemesGrid />
      </main>
      <Footer />
    </CloudBackground>
  );
}
