import { PrismaClient, Artwork, ArtworkWhereInput } from '@prisma/client';

const prisma = new PrismaClient();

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
): Promise<{
  data: Artwork[];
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