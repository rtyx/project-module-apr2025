import { prisma } from '../db';
import { searchArtworks as elasticsearchSearchArtworks, searchArtists as elasticsearchSearchArtists } from './search';
import type { ArtworkWhereInput } from '../types';

// Fallback search using Prisma
export async function fallbackSearchArtworks(params: {
  search?: string;
  page?: number;
  pageSize?: number;
  from?: number;
  to?: number;
  withImages?: boolean;
  artist?: string;
  categories?: string[];
  keywords?: string[];
}) {
  const {
    search = '',
    page = 1,
    pageSize = 12,
    from,
    to,
    withImages,
    artist,
    categories = [],
    keywords = []
  } = params;

  const skip = (page - 1) * pageSize;
  const take = pageSize;

  const whereClause: ArtworkWhereInput = {};

  if (from && to) {
    whereClause.dateFrom = {
      gte: from,
      lte: to
    };
  } else if (from) {
    whereClause.dateFrom = {
      gte: from
    };
  } else if (to) {
    whereClause.dateFrom = {
      lte: to
    };
  }

  if (withImages) {
    whereClause.multimediaReference = {
      not: '0.jpg'
    };
  }

  if (search) {
    const searchTerms = search.trim().split(/\s+/);
    const isMultiWordSearch = searchTerms.length > 1;
    
    if (isMultiWordSearch) {
      // For multi-word searches (like artist names), prioritize exact phrase matches
      whereClause.OR = [
        // Exact phrase in personsDisplay (highest priority)
        {
          personsDisplay: {
            contains: search,
            mode: 'insensitive'
          }
        },
        // Exact phrase in title
        {
          title: {
            contains: search,
            mode: 'insensitive'
          }
        },
        // Only add individual term searches if terms are unique and long enough
        ...(searchTerms.filter(term => term.length > 4).map(term => ({
          personsDisplay: {
            contains: term,
            mode: 'insensitive' as const
          }
        })))
      ];
    } else {
      // For single word searches, use broader matching
      whereClause.OR = [
        {
          personsDisplay: {
            contains: search,
            mode: 'insensitive'
          }
        },
        {
          title: {
            contains: search,
            mode: 'insensitive'
          }
        },
        {
          technique: {
            contains: search,
            mode: 'insensitive'
          }
        },
        {
          credit: {
            contains: search,
            mode: 'insensitive'
          }
        },
        {
          alternativeTitles: {
            contains: search,
            mode: 'insensitive'
          }
        }
      ];
    }
  }

  if (artist) {
    try {
      const name = artist.replace(/\s*\(\d{4}\)$/, '').trim();
      const yearMatch = artist.match(/\((\d{4})\)/);

      if (yearMatch) {
        const year = parseInt(yearMatch[1]);

        // For artists with years, match both name and year exactly
        whereClause.AND = [
          {
            personsDisplay: {
              contains: name,
              mode: 'insensitive'
            }
          },
          {
            personsDisplay: {
              contains: year.toString(),
              mode: 'insensitive'
            }
          }
        ];
      } else {
        // For exact artist matching, use contains but only for the specific artist
        // This is more precise than the general search but not as loose as before
        whereClause.personsDisplay = {
          contains: artist,
          mode: 'insensitive'
        };
      }
    } catch (error) {
      console.error('Failed to parse artist year:', error);
    }
  }

  if (categories && categories.length > 0) {
    whereClause.category = {
      in: categories
    };
  }

  if (keywords && keywords.length > 0) {
    whereClause.keywords = {
      hasSome: keywords
    };
  }

  const [artworks, total] = await Promise.all([
    prisma.artwork.findMany({
      skip,
      take,
      where: whereClause,
      orderBy: [
        { multimediaReference: { sort: 'asc', nulls: 'last' } },
        { title: { sort: 'asc', nulls: 'last' } }
      ]
    }),
    prisma.artwork.count({
      where: whereClause
    })
  ]);

  return {
    artworks,
    total
  };
}

// Fallback search for artists using Prisma
export async function fallbackSearchArtists(params: {
  search?: string;
  page?: number;
  pageSize?: number;
  nationality?: string;
  gender?: string;
}) {
  const {
    search = '',
    page = 1,
    pageSize = 10,
    nationality,
    gender
  } = params;

  const skip = (page - 1) * pageSize;
  const take = pageSize;

  const where: any = {};
  
  if (search) {
    where.OR = [
      { first: { contains: search, mode: 'insensitive' } },
      { name: { contains: search, mode: 'insensitive' } },
      { birthPlace: { contains: search, mode: 'insensitive' } },
      { birthCountry: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (nationality) {
    where.nationality = nationality;
  }

  if (gender) {
    where.gender = gender;
  }

  const [artists, total] = await Promise.all([
    prisma.artist.findMany({
      where,
      skip,
      take,
      orderBy: { name: 'asc' },
    }),
    prisma.artist.count({ where }),
  ]);

  return {
    artists,
    total
  };
}

// Wrapper function that tries Elasticsearch first, falls back to Prisma
export async function searchArtworksWithFallback(params: any) {
  try {
    const result = await elasticsearchSearchArtworks(params);
    
    // If the count is limited and we need an accurate total, use Prisma for count only
    if (result.isCountLimited) {
      console.warn('Elasticsearch count is limited, using Prisma for accurate total count');
      const fallbackResult = await fallbackSearchArtworks({
        ...params,
        pageSize: 1 // Only get count, not data
      });
      
      return {
        artworks: result.artworks,
        total: fallbackResult.total
      };
    }
    
    return {
      artworks: result.artworks,
      total: result.total
    };
  } catch (error) {
    console.warn('Elasticsearch search failed, falling back to Prisma:', error);
    return await fallbackSearchArtworks(params);
  }
}

// Wrapper function that tries Elasticsearch first, falls back to Prisma
export async function searchArtistsWithFallback(params: any) {
  try {
    return await elasticsearchSearchArtists(params);
  } catch (error) {
    console.warn('Elasticsearch search failed, falling back to Prisma:', error);
    return await fallbackSearchArtists(params);
  }
}
