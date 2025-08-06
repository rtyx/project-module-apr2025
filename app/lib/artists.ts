import { prisma } from './db';
import type { Artist, ArtistWhereInput } from './types';

export async function getArtists(query: string, currentPage: number): Promise<{
  data: Artist[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}> {
  try {
    const limit = 10;
    const skip = (currentPage - 1) * limit;

    // Build where clause
    const where: ArtistWhereInput = {};
    
    if (query) {
      where.OR = [
        { first: { contains: query, mode: 'insensitive' } },
        { name: { contains: query, mode: 'insensitive' } },
        { birthPlace: { contains: query, mode: 'insensitive' } },
        { birthCountry: { contains: query, mode: 'insensitive' } },
      ];
    }

    const [artists, total] = await Promise.all([
      prisma.artist.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
      }),
      prisma.artist.count({ where }),
    ]);

    return {
      data: artists,
      pagination: {
        page: currentPage,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error('Error fetching artists:', error);
    throw new Error('Failed to fetch artists');
  }
}

export async function getArtist(id: number): Promise<Artist> {
  try {
    const artist = await prisma.artist.findUnique({
      where: { id },
    });

    if (!artist) {
      throw new Error('Artist not found');
    }

    return artist;
  } catch (error) {
    console.error('Error fetching artist:', error);
    throw new Error('Failed to fetch artist');
  }
} 