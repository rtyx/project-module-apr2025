import { apiLogger } from '@/app/lib/logger';

export async function GET(request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const { searchParams } = new URL(request.url);
  const idsParam = searchParams.get('ids');
  const imgSize = searchParams.get('imgSize');

  if (!idsParam) {
    return Response.json({ error: 'No artwork IDs provided' }, { status: 400 });
  }

  try {
    const ids = idsParam
      .split(',')
      .map(id => parseInt(id.trim()))
      .filter(id => !isNaN(id));

    if (ids.length === 0) {
      return Response.json({
        artworks: [],
        total: 0,
      });
    }

    // TODO: Replace with Zetcom API calls
    // For now, return empty array until Zetcom integration is implemented
    const artworks: any[] = [];

    // Transform the data to match the Artwork interface and process image URLs
    const processedArtworks = await Promise.all(
      artworks.map(async (artwork: any) => {
        // Transform to match Artwork interface
        const transformedArtwork = {
          ...artwork,
          // Computed fields for backward compatibility
          title: artwork.title,
          technique: artwork.materialTechnique,
          dimensions: artwork.dimensions,
          credit: artwork.creditline,
          date: artwork.date,
          duration: artwork.duration,
          persons: artwork.personReferences.map((pr: any) => pr.personId),
          personsDisplay: artwork.personList,
          keywords: artwork.contentDescriptions
            .filter((cd: any) => cd.type === 'keyword')
            .map((cd: any) => cd.label),
          movements: artwork.contentDescriptions
            .filter((cd: any) => cd.type === 'artisticCurrency')
            .map((cd: any) => cd.label),
          place:
            artwork.contentDescriptions.find(
              (cd: any) => cd.type === 'placeGND'
            )?.label || null,
        };

        // TODO: Add image URL handling for Zetcom API integration
        // For now, set imageUrl to null
        transformedArtwork.imageUrl = null;

        return transformedArtwork;
      })
    );

    return Response.json({
      artworks: processedArtworks,
      total: processedArtworks.length,
    });
  } catch (error) {
    apiLogger.error({ error, idsParam }, 'Error fetching artworks by IDs');
    return Response.json(
      { error: 'Failed to fetch artworks' },
      { status: 500 }
    );
  }
}
