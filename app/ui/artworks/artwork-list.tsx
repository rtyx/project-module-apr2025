import {ArtworkGrid} from "@/app/ui/artworks/artwork-grid";
import {ArtworkTable} from "@/app/ui/artworks/artwork-table";
import {Artwork} from "@prisma/client";

export function ArtworkList({artworks, viewType}: { artworks: Artwork[], viewType: 'grid' | 'table' }) {
  return (
    <div>
      {viewType === 'grid' ? (
        <ArtworkGrid artworks={artworks}></ArtworkGrid>
      ) : (
        <ArtworkTable artworks={artworks}></ArtworkTable>
      )}
    </div>
  );
} 