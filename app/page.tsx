import { 
  NavigationHeader, 
  HeroImage,
  HeroSection, 
  FavoritesSection,
  ThemesGrid, 
  Footer 
} from '@/app/ui/homepage';

export default function Homepage() {
  return (
    <>
      <NavigationHeader />
      <HeroImage artworkId={569} />
      <main>
        <HeroSection />
        <FavoritesSection />
        <ThemesGrid />
      </main>
      <Footer />
    </>
  );
}
