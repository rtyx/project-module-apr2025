'use client';

import { FavoritesSection, Footer, HeroImage, HeroSection, ThemesGrid } from '@/app/ui/homepage';
import classes from './home-page.module.css';

export function HomePage() {
  return (
    <div className={classes.homePage}>
      <HeroImage artworkId={569} />
      <HeroSection />
      <main>
        <FavoritesSection />
        <ThemesGrid />
      </main>
      <Footer />
    </div>
  );
}
