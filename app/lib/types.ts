// TypeScript interfaces based on Prisma schema models

export interface Artwork {
  id: number;
  titleTxt: string | null;
  titleDateEn: string | null;
  titleDateDe: string | null;
  titleFurtherEn: string | null;
  titleFurtherDe: string | null;
  dateEn: string | null;
  dateDe: string | null;
  dateSort: string | null;
  briefDescriptionEn: string | null;
  briefDescriptionDe: string | null;
  materialTechniqueEn: string | null;
  materialTechniqueDe: string | null;
  dimensionsEn: string | null;
  dimensionsDe: string | null;
  durationEn: string | null;
  durationDe: string | null;
  creditlineEn: string | null;
  creditlineDe: string | null;
  inventoryKey: string | null;
  objectNumber: string | null;
  acquisitionYear: string | null;
  personSort: string | null;
  personListEn: string | null;
  personListDe: string | null;
  multiplePersons: boolean | null;
  categoryId: number | null;
  systematicId: number | null;
  lastModified: Date | null;
  
  // Relations
  category?: Category | null;
  systematic?: Systematic | null;
  personReferences?: PersonReference[];
  contentDescriptions?: ContentDescription[];
  multimediaObjectReferences?: MultimediaObjectReference[];
  multimediaItems?: MultimediaItem[];
  ownershipEntries?: OwnershipEntry[];
  
  // Computed fields for backward compatibility
  title?: string | null;
  technique?: string | null;
  dimensions?: string | null;
  credit?: string | null;
  date?: string | null;
  duration?: string | null;
  hasImageInS3?: boolean;
  imageUrl?: string | null;
  
  // Additional fields from API response
  provenanceLiterature?: string | null;
  aboutProvenanceDe?: string | null;
  aboutProvenanceEn?: string | null;
  multimediaReference?: string | null;
  briefDescriptionSourceDe?: string | null;
  briefDescriptionSourceEn?: string | null;
  provenanceWithoutDateDe?: string | null;
  provenanceWithoutDateEn?: string | null;
  provenanceText?: string | null;
  inscriptionDe?: string | null;
  inscriptionEn?: string | null;
  currentLocation?: string | null;
  persons?: number[];
  personsDisplay?: string | null;
  keywords?: string[];
  movements?: string[];
  place?: string | null;
}

export interface Person {
  id: number;
  nameEn: string;
  nameDe: string;
  dateEn: string | null;
  dateDe: string | null;
  birthYear: number | null;
  gndLink: string | null;
  sortName: string | null;
  urls: any | null;
  objectReferences: any | null;
}

export interface PersonReference {
  id: number;
  objectId: number;
  personId: number;
  referencedId: number;
  roleEn: string | null;
  roleDe: string | null;
  sortOrder: number | null;
  originalData: any;
  person: Person;
}

export interface Category {
  id: number;
  nameEn: string | null;
  nameDe: string;
  nameEnPl: string | null;
  nameDePl: string | null;
}

export interface Systematic {
  id: number;
  nameEn: string;
  nameDe: string;
}

export interface Keyword {
  id: number;
  nameEn: string | null;
  nameDe: string;
}

export interface ArtisticMovement {
  id: number;
  nameEn: string;
  nameDe: string;
}

export interface Place {
  id: number;
  nameEn: string | null;
  nameDe: string;
}

export interface ContentType {
  id: number;
  nameEn: string | null;
  nameDe: string;
}

export interface OwnershipEntry {
  id: number;
  objectId: number;
  sortOrder: number | null;
  provenanceText: string | null;
  originalData: any;
}

export interface ContentDescription {
  id: number;
  objectId: number;
  artisticMovementId: number | null;
  keywordId: number | null;
  placeId: number | null;
  contentTypeId: number | null;
  personText: string | null;
  originalData: any;
  artisticMovement?: ArtisticMovement | null;
  keyword?: Keyword | null;
  place?: Place | null;
  contentType?: ContentType | null;
}

export interface MultimediaObjectReference {
  id: number;
  objectId: number;
  mulObjectId: string;
  mulOnlineBoo: string | null;
  referenceType: string;
  itemCount: number;
  sampleThumbnailUri: string | null;
  lastModified: Date | null;
  originalData: any;
}

export interface MultimediaObjectItem {
  id: number;
  objectId: number;
  mulObjectId: string;
  referencedId: number;
  isDefault: boolean;
  extraSmallUri: string | null;
  smallUri: string | null;
  mediumUri: string | null;
  largeUri: string | null;
  extraLargeUri: string | null;
  lastModified: Date | null;
  originalData: any;
}

export interface MultimediaItem {
  id: number;
  objectId: number;
  internetVocId: number | null;
  referencedId: number;
  photoCredit: string | null;
  isDefault: boolean;
  isMainImage: boolean;
  extraSmallUri: string | null;
  smallUri: string | null;
  mediumUri: string | null;
  largeUri: string | null;
  extraLargeUri: string | null;
  lastModified: Date | null;
  originalData: any;
}

// Prisma where clause types for filtering (used by Elasticsearch)
export interface ArtworkWhereInput {
  OR?: ArtworkWhereInput[];
  AND?: ArtworkWhereInput[];
  titleTxt?: { contains: string; mode?: 'insensitive' };
  titleDateEn?: { contains: string; mode?: 'insensitive' };
  titleDateDe?: { contains: string; mode?: 'insensitive' };
  materialTechniqueEn?: { contains: string; mode?: 'insensitive' } | string;
  materialTechniqueDe?: { contains: string; mode?: 'insensitive' };
  creditlineEn?: { contains: string; mode?: 'insensitive' };
  creditlineDe?: { contains: string; mode?: 'insensitive' };
  briefDescriptionEn?: { contains: string; mode?: 'insensitive' };
  briefDescriptionDe?: { contains: string; mode?: 'insensitive' };
  categoryId?: number | { in: number[] };
  systematicId?: number | { in: number[] };
  dateSort?: { gte?: string; lte?: string };
  dateEn?: { gte?: string; lte?: string };
  dateDe?: { gte?: string; lte?: string };
  personReferences?: {
    some?: {
      personId?: number;
      person?: {
        OR?: Array<{
          nameEn?: { contains: string; mode?: 'insensitive' };
          nameDe?: { contains: string; mode?: 'insensitive' };
        }>;
        nameEn?: { contains: string; mode?: 'insensitive' };
        nameDe?: { contains: string; mode?: 'insensitive' };
      };
    };
  };
  contentDescriptions?: {
    some?: {
      keywordId?: number;
      artisticMovementId?: number;
      placeId?: number;
    };
  };
  multimediaItems?: {
    some?: {
      isMainImage?: boolean;
    };
  };
}

export interface ArtistWhereInput {
  OR?: ArtistWhereInput[];
  nameEn?: { contains: string; mode?: 'insensitive' };
  nameDe?: { contains: string; mode?: 'insensitive' };
  dateEn?: { contains: string; mode?: 'insensitive' };
  dateDe?: { contains: string; mode?: 'insensitive' };
  birthYear?: { gte?: number; lte?: number };
  sortName?: { contains: string; mode?: 'insensitive' };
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