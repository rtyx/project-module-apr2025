import { 
  NavigationHeader, 
  HeroImage,
  HeroSection, 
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
        <ThemesGrid />
      </main>
      <Footer />
    </>
  );
}
