// TypeScript interfaces based on Prisma schema models

export interface Artwork {
  id: number;
  title: string | null;
  alternativeTitles: string | null;
  technique: string | null;
  dimensions: string | null;
  inventoryKey: string | null;
  credit: string | null;
  editionNr: string | null;
  edition: string | null;
  acquisitionYear: string | null;
  category: string | null;
  systematics: string | null;
  dateFrom: number | null;
  multimediaReference: string | null;
  hasImageInS3: boolean | null;
  duration: string | null;
  date: string | null;
  keywords: string[];
  movements: string[];
  place: string | null;
  imageUrl: string | null;
  persons: number[];
  checked: boolean | null;
  personsDisplay: string | null;
}

export interface Artist {
  id: number;
  first: string | null;
  name: string | null;
  birthPrefix: string | null;
  birthDate: string | null;
  birthPlace: string | null;
  birthCountry: string | null;
  deathPrefix: string | null;
  deathDate: string | null;
  deathPlace: string | null;
  deathCountry: string | null;
  lifeDataCombined: string | null;
  nationality: string | null;
  currentLocation: string | null;
  gender: string | null;
  type: string | null;
}

export interface Category {
  name: string;
}

export interface Keyword {
  name: string;
}

export interface Movement {
  name: string;
}

// Prisma where clause types for filtering
export interface ArtworkWhereInput {
  OR?: ArtworkWhereInput[];
  AND?: ArtworkWhereInput[];
  title?: { contains: string; mode?: 'insensitive' };
  alternativeTitles?: { contains: string; mode?: 'insensitive' };
  technique?: { contains: string; mode?: 'insensitive' } | string;
  credit?: { contains: string; mode?: 'insensitive' };
  place?: { contains: string; mode?: 'insensitive' };
  category?: string | { in: string[] };
  dateFrom?: { gte?: number; lte?: number };
  movements?: { has: string };
  keywords?: { has: string } | { hasSome: string[] };
  multimediaReference?: { not: string };
  hasImageInS3?: boolean;
  personsDisplay?: { contains: string; mode?: 'insensitive' };
  persons?: { hasSome: number[] };
}

export interface ArtistWhereInput {
  OR?: ArtistWhereInput[];
  first?: { contains: string; mode?: 'insensitive' };
  name?: { contains: string; mode?: 'insensitive' };
  birthPlace?: { contains: string; mode?: 'insensitive' };
  birthCountry?: { contains: string; mode?: 'insensitive' };
  nationality?: string;
  gender?: string;
}

// Pagination types
export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ArtworksResponse {
  data: Artwork[];
  pagination: PaginationInfo;
} 