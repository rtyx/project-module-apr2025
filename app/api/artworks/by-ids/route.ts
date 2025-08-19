

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const idsParam = searchParams.get('ids');
  const imgSize = searchParams.get('imgSize');

  if (!idsParam) {
    return Response.json(
      { error: 'No artwork IDs provided' },
      { status: 400 }
    );
  }

  try {
    const ids = idsParam.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
    
    if (ids.length === 0) {
      return Response.json({
        artworks: [],
        total: 0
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
          title: artwork.titleTxt || artwork.titleDateEn || artwork.titleDateDe,
          technique: artwork.materialTechniqueEn || artwork.materialTechniqueDe,
          dimensions: artwork.dimensionsEn || artwork.dimensionsDe,
          credit: artwork.creditlineEn || artwork.creditlineDe,
          date: artwork.dateEn || artwork.dateDe,
          duration: artwork.durationEn || artwork.durationDe,
          hasImageInS3: artwork.multimediaItems.length > 0,
          persons: artwork.personReferences.map((pr: any) => pr.personId),
          personsDisplay: artwork.personListEn || artwork.personListDe,
          keywords: artwork.contentDescriptions
            .filter((cd: any) => cd.keyword)
            .map((cd: any) => cd.keyword!.nameEn || cd.keyword!.nameDe),
          movements: artwork.contentDescriptions
            .filter((cd: any) => cd.artisticMovement)
            .map((cd: any) => cd.artisticMovement!.nameEn || cd.artisticMovement!.nameDe),
          place: artwork.contentDescriptions
            .find((cd: any) => cd.place)?.place?.nameEn || 
            artwork.contentDescriptions
              .find((cd: any) => cd.place)?.place?.nameDe || null
        };

        // TODO: Add image URL handling for Zetcom API integration
        // For now, set imageUrl to null
        transformedArtwork.imageUrl = null;

        return transformedArtwork;
      })
    );

    return Response.json({
      artworks: processedArtworks,
      total: processedArtworks.length
    });
  } catch (error) {
    console.error('Error fetching artworks by IDs:', error);
    return Response.json(
      { error: 'Failed to fetch artworks' },
      { status: 500 }
    );
  }
}
