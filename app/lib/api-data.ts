import { prisma } from './db';
import type { Artist, ArtistWhereInput, Artwork, ArtworkWhereInput } from './types';

// Artist-related functions
export async function getArtistsWithFilters(filters: {
  page?: number;
  limit?: number;
  search?: string;
  nationality?: string;
  gender?: string;
}) {
  const { page = 1, limit = 10, search = '', nationality = '', gender = '' } = filters;
  const skip = (page - 1) * limit;

  const where: ArtistWhereInput = {};
  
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
      take: limit,
      orderBy: { name: 'asc' },
    }),
    prisma.artist.count({ where }),
  ]);

  return {
    data: artists,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Artwork-related functions
export async function getArtworksWithFilters(filters: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  technique?: string;
  dateFrom?: string;
  dateTo?: string;
  movement?: string;
  keyword?: string;
}) {
  const { 
    page = 1, 
    limit = 10, 
    search = '', 
    category = '', 
    technique = '', 
    dateFrom = '', 
    dateTo = '', 
    movement = '', 
    keyword = '' 
  } = filters;
  
  const skip = (page - 1) * limit;

  const where: ArtworkWhereInput = {};
  
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { alternativeTitles: { contains: search, mode: 'insensitive' } },
      { technique: { contains: search, mode: 'insensitive' } },
      { credit: { contains: search, mode: 'insensitive' } },
      { place: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (category) {
    where.category = category;
  }

  if (technique) {
    where.technique = { contains: technique, mode: 'insensitive' };
  }

  if (dateFrom || dateTo) {
    where.dateFrom = {};
    if (dateFrom) {
      where.dateFrom.gte = parseInt(dateFrom);
    }
    if (dateTo) {
      where.dateFrom.lte = parseInt(dateTo);
    }
  }

  if (movement) {
    where.movements = { has: movement };
  }

  if (keyword) {
    where.keywords = { has: keyword };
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
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Utility functions for dropdowns and filters
export async function getCategories() {
  return await prisma.category.findMany({
    orderBy: { name: 'asc' },
  });
}

export async function getKeywords() {
  return await prisma.keyword.findMany({
    orderBy: { name: 'asc' },
  });
}

export async function getMovements() {
  return await prisma.movement.findMany({
    orderBy: { name: 'asc' },
  });
}

export async function getNationalities() {
  const artists = await prisma.artist.findMany({
    select: { nationality: true },
    where: { nationality: { not: null } },
  });
  
  const nationalities = [...new Set(artists.map((a: { nationality: string | null }) => a.nationality).filter(Boolean))];
  return nationalities.sort();
}

export async function getTechniques() {
  const artworks = await prisma.artwork.findMany({
    select: { technique: true },
    where: { technique: { not: null } },
  });
  
  const techniques = [...new Set(artworks.map((a: { technique: string | null }) => a.technique).filter(Boolean))];
  return techniques.sort();
} 