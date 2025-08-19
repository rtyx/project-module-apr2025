// TypeScript interfaces for the application data models

export interface Artwork {
  id: number;
  title: string | null;
  titleDate: string | null;
  titleFurther: string | null;
  date: string | null;
  dateSort: string | null;
  briefDescription: string | null;
  materialTechnique: string | null;
  dimensions: string | null;
  duration: string | null;
  creditline: string | null;
  inventoryKey: string | null;
  objectNumber: string | null;
  acquisitionYear: string | null;
  personSort: string | null;
  personList: string | null;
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
  
  // Additional fields from API response
  provenanceLiterature?: string | null;
  aboutProvenance?: string | null;
  multimediaReference?: string | null;
  briefDescriptionSource?: string | null;
  provenanceWithoutDate?: string | null;
  provenanceText?: string | null;
  inscription?: string | null;
  currentLocation?: string | null;
  persons?: number[];
  personsDisplay?: string | null;
  keywords?: string[];
  movements?: string[];
  place?: string | null;
  
  // Legacy computed fields for backward compatibility
  technique?: string | null;
  credit?: string | null;
  hasImageInS3?: boolean;
  imageUrl?: string | null;
}

export interface Artist {
  id: number;
  name: string;
  date: string | null;
  birthYear: number | null;
  gndLink: string | null;
  sortName: string | null;
  urls: any | null;
  objectReferences: any | null;
}

export interface Person {
  id: number;
  name: string;
  date: string | null;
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
  role: string | null;
  sortOrder: number | null;
  originalData: any;
  person: Person;
}

export interface Category {
  id: number;
  name: string | null;
  namePl: string | null;
}

export interface Systematic {
  id: number;
  name: string;
}

export interface Keyword {
  id: number;
  name: string;
}

export interface ArtisticMovement {
  id: number;
  name: string;
}

export interface Place {
  id: number;
  name: string;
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

// TODO: These types may need to be updated for Zetcom API integration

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