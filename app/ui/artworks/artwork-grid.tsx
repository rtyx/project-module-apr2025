import {Grid, GridCol} from '@mantine/core';
import {ArtworkCard} from './artwork-card';

// Use the inferred type from Prisma operations
type Artwork = Awaited<ReturnType<typeof import('@/app/lib/artworks').getArtwork>>;

export function ArtworkGrid({artworks}: { artworks: Artwork[] }) {
  return (
    <Grid>
      {artworks.map((artwork: Artwork) => (
        <GridCol key={artwork.id} span={4}>
          <ArtworkCard artwork={artwork}></ArtworkCard>
        </GridCol>
      ))}
    </Grid>
  );
} 