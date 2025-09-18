/**
 * @fileoverview TypeScript interfaces for raw person data structures.
 *
 * This module defines the complete type system for person/artist data as it exists
 * in the MongoDB collection before transformation. It includes biographical information,
 * relationships, associated artworks, and external references that comprise
 * the museum's person data model.
 *
 * Key features:
 * - Complete person data structure mapping
 * - Multilingual biographical fields (German/English)
 * - Artwork associations with metadata
 * - Person relationships and connections
 * - External authority links (GND, URLs)
 * - Professional and personal information
 *
 * @example
 * ```typescript
 * import type { RawPersonData } from './person';
 *
 * // Type-safe person processing
 * function processPerson(data: RawPersonData) {
 *   const name = data.PerPersonTxt_de || data.PerPersonTxt_en;
 *   const artworks = data.PerObjectRef?.Items || [];
 *   // ... transform data
 * }
 * ```
 */

/**
 * Raw person URL structure for external web references.
 * Contains multilingual address/URL information for the person.
 */
export interface RawPersonURL {
  /** URL or address text in German */
  ObjAddressTxt_de?: string;
  /** URL or address text in English */
  ObjAddressTxt_en?: string;
}

/**
 * Raw object module reference for person's associated artworks.
 * Contains metadata about the collection of artworks associated with this person.
 */
export interface RawObjectModuleRef {
  /** Module name or type identifier */
  ModuleTxt?: string;
  /** Total number of associated artworks */
  TotalSizeLnu?: number;
  /** Array of artwork items created by or associated with this person */
  Items?: RawObjectItem[];
}

/**
 * Raw object item structure for artworks associated with a person.
 * Contains basic artwork information and the person's relationship to it.
 */
export interface RawObjectItem {
  /** Reference to the artwork record ID */
  ReferencedId?: number;
  /** Year or date range when the artwork was created */
  ObjDateYearFromTxt?: string;
  /** Whether the artwork is currently on view/display */
  ObjOnViewBoo?: boolean;
  /** Person's role/relationship label in German */
  LinkLabelTxt_de?: string;
  /** Person's role/relationship label in English */
  LinkLabelTxt_en?: string;
  /** Available thumbnail images for the artwork */
  Thumbnails?: RawThumbnail[];
}

/**
 * Raw person module reference for interpersonal relationships.
 * Contains metadata about relationships between this person and others.
 */
export interface RawPersonModuleRef {
  /** Module name or type identifier */
  ModuleTxt?: string;
  /** Total number of person relationships */
  TotalSizeLnu?: number;
  /** Array of related person items */
  Items?: RawPersonRelationItem[];
}

/**
 * Raw person relation item for interpersonal connections.
 * Describes relationships between persons (teacher/student, collaborator, etc.).
 */
export interface RawPersonRelationItem {
  /** Reference to the related person's record ID */
  ReferencedId?: number;
  /** Link label in German */
  LinkLabelTxt_de?: string;
  /** Link label in English */
  LinkLabelTxt_en?: string;
  /** Relationship description in German */
  RelationTxt_de?: string;
  /** Relationship description in English */
  RelationTxt_en?: string;
}

/**
 * Raw thumbnail structure with multiple size variants.
 * Provides different image sizes for responsive display and performance optimization.
 */
export interface RawThumbnail {
  /** Whether this is the default/primary thumbnail */
  DefaultBoo?: boolean;
  /** Last modification timestamp */
  __lastModified?: string;
  /** Available thumbnail sizes with their URIs */
  Sizes?: {
    ExtraSmallUri?: string;
    SmallUri?: string;
    MediumUri?: string;
    LargeUri?: string;
    ExtraLargeUri?: string;
  };
}

/**
 * Complete raw person data structure as stored in MongoDB.
 *
 * This interface represents the full person/artist record before any transformation
 * or processing. It includes biographical information, professional details,
 * relationships, and associated artworks with extensive multilingual support.
 *
 * Key sections:
 * - Core identification and names
 * - Biographical dates and places
 * - Professional information and titles
 * - External authority references (GND)
 * - Associated artworks and relationships
 * - Multilingual biographical descriptions
 * - Nationality and location information
 */
export interface RawPersonData {
  // Core identification
  Id?: number;
  _id?: { $oid: string };
  __lastModified?: string;

  // Person names and identification
  PerPersonTxt_de?: string;
  PerPersonTxt_en?: string;
  PerPersonSortTxt?: string;
  PerFirstNameTxt?: string;
  PerLastNameTxt?: string;

  // Dates and life information
  PerDateTxt_de?: string;
  PerDateTxt_en?: string;
  PerBirthYearTxt?: number;
  PerDeathYearTxt?: number;
  PerBirthDateTxt?: string;
  PerDeathDateTxt?: string;
  PerBirthPlaceTxt?: string;
  PerDeathPlaceTxt?: string;

  // External links and references
  PerGNDLinkTxt?: string;
  PerURLGrp?: RawPersonURL[];

  // Biographical information
  PerBiographyTxt_de?: string;
  PerBiographyTxt_en?: string;
  PerNationalityTxt_de?: string;
  PerNationalityTxt_en?: string;

  // Professional information
  PerProfessionTxt_de?: string;
  PerProfessionTxt_en?: string;
  PerTitleTxt_de?: string;
  PerTitleTxt_en?: string;

  // Related objects/artworks
  PerObjectRef?: RawObjectModuleRef;

  // Other references
  PerPersonRef?: RawPersonModuleRef;
}
