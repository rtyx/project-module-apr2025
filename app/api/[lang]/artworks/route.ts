import { ArtworksController } from '@/app/lib/controllers/artworks-controller';
import { ArtworkRepository } from '@/app/lib/repositories/artwork-repository';
import { ArtworksService } from '@/app/lib/services/artworks-service';
import { NextRequest, NextResponse } from 'next/server';

const artworkRepository = new ArtworkRepository();
const artworksService = new ArtworksService(artworkRepository);
const artworksController = new ArtworksController(artworksService);

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ lang: string }> }
): Promise<NextResponse> {
  const { lang } = await params;
  return artworksController.searchArtworks(request, lang);
}
