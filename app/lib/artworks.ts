import { prisma } from './db';
import type { Artwork, ArtworkWhereInput, ArtworksResponse } from './types';

export async function getArtworks(
  query: string, 
  currentPage: number,
  filters?: {
    category?: string;
    technique?: string;
    dateFrom?: string;
    dateTo?: string;
    movement?: string;
    keyword?: string;
  }
): Promise<ArtworksResponse> {
  try {
    const limit = 10;
    const skip = (currentPage - 1) * limit;

    // Build where clause
    const where: ArtworkWhereInput = {};
    
    if (query) {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { alternativeTitles: { contains: query, mode: 'insensitive' } },
        { technique: { contains: query, mode: 'insensitive' } },
        { credit: { contains: query, mode: 'insensitive' } },
        { place: { contains: query, mode: 'insensitive' } },
      ];
    }

    if (filters?.category) {
      where.category = filters.category;
    }

    if (filters?.technique) {
      where.technique = { contains: filters.technique, mode: 'insensitive' };
    }

    if (filters?.dateFrom || filters?.dateTo) {
      where.dateFrom = {};
      if (filters.dateFrom) {
        where.dateFrom.gte = parseInt(filters.dateFrom);
      }
      if (filters.dateTo) {
        where.dateFrom.lte = parseInt(filters.dateTo);
      }
    }

    if (filters?.movement) {
      where.movements = { has: filters.movement };
    }

    if (filters?.keyword) {
      where.keywords = { has: filters.keyword };
    }

    const [artworks, total] = await Promise.all([
      prisma.artwork.findMany({
        where,
        skip,
        take: limit,
        orderBy: { title: 'asc' },
      }),
      prisma.artwork.count({ where }),
    ]);

    return {
      data: artworks,
      pagination: {
        page: currentPage,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error('Error fetching artworks:', error);
    throw new Error('Failed to fetch artworks');
  }
}

export async function getArtwork(id: number): Promise<Artwork> {
  try {
    const artwork = await prisma.artwork.findUnique({
      where: { id },
    });

    if (!artwork) {
      throw new Error('Artwork not found');
    }

    return artwork;
  } catch (error) {
    console.error('Error fetching artwork:', error);
    throw new Error('Failed to fetch artwork');
  }
} 

export async function getArtworksByArtist(artistId: number): Promise<Artwork[]> {
  try {
    console.log('Fetching artworks for artist ID:', artistId);
    
    const artworks = await prisma.artwork.findMany({
      where: {
        persons: {
          has: artistId
        }
      },
      orderBy: { title: 'asc' },
    });

    console.log('Found artworks:', artworks.length);
    return artworks;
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