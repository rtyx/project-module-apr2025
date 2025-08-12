import { prisma } from './db';
import type { Artwork } from './types';

export async function getArtwork(id: number): Promise<Artwork> {
  try {
    const artwork = await (prisma as any).object.findUnique({
      where: { id },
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
          orderBy: [
            { isMainImage: 'desc' },
            { isDefault: 'desc' }
          ]
        },
        multimediaObjectReferences: true,
        ownershipEntries: {
          orderBy: {
            sortOrder: "asc"
          }
        }
      }
    });

    if (!artwork) {
      throw new Error('Artwork not found');
    }

    // Transform the data to match the Artwork interface
    const transformedArtwork: Artwork = {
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

    return transformedArtwork;
  } catch (error) {
    console.error('Error fetching artwork:', error);
    throw new Error('Failed to fetch artwork');
  }
}

export async function getArtworksByArtist(artistId: number): Promise<Artwork[]> {
  try {
    console.log('Fetching artworks for artist ID:', artistId);
    
    const artworks = await (prisma as any).object.findMany({
      where: {
        personReferences: {
          some: {
            personId: artistId
          }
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
      orderBy: { titleTxt: 'asc' },
    });

    console.log('Found artworks:', artworks.length);
    
    // Transform the data to match the Artwork interface
    const transformedArtworks: Artwork[] = artworks.map((artwork: any) => ({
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
    }));

    return transformedArtworks;
  } catch (error) {
    console.error('Error fetching artworks by artist:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      artistId
    });
    throw new Error('Failed to fetch artworks by artist');
  }
} 