'use client';

import { CloudBackground } from '@/app/ui/artworks/cloud-background';
import {
  FavoritesSection,
  Footer,
  HeroImage,
  HeroSection,
  ThemesGrid,
} from '@/app/ui/homepage';
import classes from './home-page.module.css';

export function HomePage() {
  return (
    <div className={classes.homePage}>
      <CloudBackground artworkId="569" opacity={0.3} blur={true}>
        <HeroImage artworkId={569} />
        <HeroSection />
        <main>
          <FavoritesSection />
          <ThemesGrid />
        </main>
        <Footer />
      </CloudBackground>
    </div>
  );
}
