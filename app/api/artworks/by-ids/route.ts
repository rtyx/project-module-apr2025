import { getSignedImageUrl } from '@/app/util/s3';
import { prisma } from '@/app/lib/db';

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

    // Fetch artworks by IDs
    const artworks = await (prisma as any).object.findMany({
      where: {
        id: {
          in: ids
        }
      },
      include: {
        category: true,
        systematic: true,
        personReferences: {
          include: {
            person: true
          },
          orderBy: {
            sortOrder: 'asc'
          }
        },
        contentDescriptions: {
          include: {
            artisticMovement: true,
            keyword: true,
            place: true,
            contentType: true
          }
        },
        multimediaItems: {
          where: {
            isMainImage: true
          }
        }
      },
      orderBy: {
        titleTxt: 'asc'
      }
    });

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

        // Add image URL if the artwork has images
        if (transformedArtwork.hasImageInS3) {
          let url = `img/${artwork.id}.jpg`;

          if (imgSize === '200') {
            url = `thumbnails_200/${artwork.id}.jpg`;
          } else if (imgSize === '400') {
            url = `thumbnails_400/${artwork.id}.jpg`;
          } else if (imgSize === '514') {
            url = `thumbnails_514/${artwork.id}.jpg`;
          }

          transformedArtwork.imageUrl = await getSignedImageUrl(url);
        }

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
