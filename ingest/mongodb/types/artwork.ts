/**
 * @fileoverview TypeScript interfaces for raw artwork data structures.
 *
 * This module defines the complete type system for artwork data as it exists
 * in the MongoDB collection before transformation. It includes all nested
 * structures, reference modules, and multilingual fields that comprise
 * the museum's artwork data model.
 *
 * Key features:
 * - Complete raw data structure mapping
 * - Multilingual field support (German/English)
 * - Nested reference modules (multimedia, persons, etc.)
 * - Vocabulary and taxonomy structures
 * - Provenance and ownership tracking
 * - Optional field handling throughout
 *
 * @example
 * ```typescript
 * import type { RawArtworkData } from './artwork';
 *
 * // Type-safe artwork processing
 * function processArtwork(data: RawArtworkData) {
 *   const title = data.ObjTitleTxt;
 *   const persons = data.ObjPersonRef?.Items || [];
 *   // ... transform data
 * }
 * ```
 */

/**
 * Person module reference with typed items array.
 * Contains references to person records associated with an artwork.
 */
export interface RawPersonModuleRef extends RawModuleRef {
  Items?: RawPersonItem[];
}

/**
 * Object group module reference with typed items array.
 * Contains references to related artworks or object groupings.
 */
export interface RawObjectGroupModuleRef extends RawModuleRef {
  Items?: RawObjectGroupItem[];
}

/**
 * Raw multimedia item structure containing image and media references.
 * Includes thumbnail data, usage permissions, and photo credits.
 */
export interface RawMultimediaItem {
  /** Unique identifier for the multimedia record */
  ReferencedId?: number;
  /** Array of available thumbnail sizes and URIs */
  Thumbnails?: RawThumbnail[];
  /** Photo credit text for attribution */
  MulPhotocreditTxt?: string;
  /** Whether this media can be used/displayed publicly */
  MulUsageBoo?: boolean;
  /** Internet usage vocabulary with multilingual labels */
  MulInternetVoc?: {
    NodeId?: number;
    LabelTxt_de?: string;
    LabelTxt_en?: string;
  };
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
 * Raw person item structure for artwork-person associations.
 * Contains person dates, labels, and sorting information.
 */
export interface RawPersonItem {
  /** Person dates in German */
  PerDateTxt_de?: string;
  /** Person dates in English */
  PerDateTxt_en?: string;
  /** Link label/role in German */
  LinkLabelTxt_de?: string;
  /** Link label/role in English */
  LinkLabelTxt_en?: string;
  /** Reference to the person record ID */
  ReferencedId?: number;
  /** Sort order for display */
  SortLnu?: number | null;
}

/**
 * Raw content description structure for artwork classification.
 * Contains vocabulary references and textual descriptions for categorization.
 */
export interface RawContentDescription {
  /** Artistic movement/currency vocabulary */
  ObjArtisticCurrencVoc?: RawVocab;
  /** Keywords vocabulary for subject classification */
  ObjKeyWordVoc?: RawVocab;
  /** GND place vocabulary reference */
  ObjPlaceGNDVoc?: RawVocab;
  /** Person description text in German */
  ObjPersonTxt_de?: string;
  /** Person description text in English */
  ObjPersonTxt_en?: string;
  /** Object type vocabulary */
  ObjTypeVoc?: RawVocab;
}

/**
 * Raw vocabulary structure for controlled terminology.
 * Represents standardized terms with multilingual labels.
 */
export interface RawVocab {
  /** Unique node identifier in the vocabulary system */
  NodeId?: number;
  /** German label for the vocabulary term */
  LabelTxt_de?: string;
  /** English label for the vocabulary term */
  LabelTxt_en?: string;
}

/**
 * Raw ownership structure for provenance tracking.
 * Contains information about object ownership history and sources.
 */
export interface RawOwnership {
  /** Provenance description text */
  ObjProvenanceTxt?: string;
  /** Source information for the provenance record */
  ObjSourceTxt?: string | null;
  /** Sort order for chronological display */
  ObjSortLnu?: number;
}

/**
 * Raw object group item structure for artwork relationships.
 * Simple reference to related objects in the same group.
 */
export interface RawObjectGroupItem {
  /** Reference to the related object's ID */
  ReferencedId?: number;
}

/**
 * Raw current location structure for artwork placement.
 * Tracks where an artwork is currently located within the museum.
 */
export interface RawCurrentLocation {
  /** Location vocabulary (can be string or vocab object) */
  LocationVoc?: string | RawVocab;
  /** Location description in German */
  LocationTxt_de?: string;
  /** Location description in English */
  LocationTxt_en?: string;
  /** Room vocabulary reference */
  LocationRoomVoc?: RawVocab;
}

/**
 * Raw ownership status structure for legal classification.
 * Indicates the legal status or category of ownership.
 */
export interface RawOwnershipStatus {
  /** Category vocabulary for ownership classification */
  CategoryVoc?: RawVocab;
}

/**
 * Base module reference structure for linked data modules.
 * Provides metadata about referenced collections and their contents.
 */
export interface RawModuleRef {
  /** Module name or type identifier */
  ModuleTxt?: string;
  /** Total number of items in the module */
  TotalSizeLnu?: number;
  /** Array of items (type varies by specific module) */
  Items?: unknown[];
}

/**
 * Multimedia module reference with typed items array.
 * Extends base module to specifically handle multimedia content.
 */
export interface RawMultimediaModuleRef extends RawModuleRef {
  Items?: RawMultimediaItem[];
}

/**
 * Complete raw artwork data structure as stored in MongoDB.
 *
 * This interface represents the full artwork record before any transformation
 * or processing. It includes all possible fields from the source system,
 * with extensive multilingual support and complex nested structures.
 *
 * Key sections:
 * - Core identification and metadata
 * - Multilingual titles and descriptions
 * - Technical details (materials, dimensions, etc.)
 * - Person associations and credits
 * - Provenance and ownership history
 * - Multimedia references and thumbnails
 * - Location and exhibition status
 * - Vocabulary and classification data
 */
export interface RawArtworkData {
  // Core identification
  Id?: number;
  _id?: { $oid: string };
  __lastModified?: string;

  // Title fields
  ObjTitleTxt?: string;
  ObjTitleFurtherTxt_de?: string;
  ObjTitleFurtherTxt_en?: string;
  ObjTitleDateTxt_de?: string;
  ObjTitleDateTxt_en?: string;

  // Date fields
  ObjDateTxt_de?: string;
  ObjDateTxt_en?: string;
  ObjDateSortTxt?: string;
  ObjPersonSortTxt?: string;

  // Display status
  ObjOnViewTxt_de?: string;
  ObjOnViewTxt_en?: string;

  // Descriptions
  ObjBriefDescriptionTxt_de?: string;
  ObjBriefDescriptionTxt_en?: string;
  ObjBriefDescriptionSourceTxt_de?: string;
  ObjBriefDescriptionSourceTxt_en?: string;

  // Technical details
  ObjMaterialTechniqueTxt_de?: string;
  ObjMaterialTechniqueTxt_en?: string;
  ObjDimensionsTxt_de?: string;
  ObjDimensionsTxt_en?: string;
  ObjCreditlineTxt_de?: string;
  ObjCreditlineTxt_en?: string;
  ObjInscriptionTxt_de?: string;
  ObjInscriptionTxt_en?: string;
  ObjInscriptionsMarks_de?: string;
  ObjInscriptionsMarks_en?: string;

  // Edition and inventory
  ObjEditionNrTxt?: string | null;
  ObjEditionTxt?: string | null;
  ObjObjectNumberTxt?: string;
  'Inv. Nr.'?: string;
  ObjAcquisitionYearTxt?: string;
  ObjOtherNumberTxt?: string | null;

  // Literature and location
  ObjLiteratureTxt?: string;
  ObjCurrentLocationTxt?: string;

  // Boolean fields
  ObjRecentAcquisitionBoo?: boolean;
  ObjMultiplePersonsBoo?: boolean;
  ObjProvenanceInternetPublicBoo?: boolean;

  // Person and work information
  ObjPersonListTxt_de?: string;
  ObjPersonListTxt_en?: string;
  ObjPersonMasonryTxt_de?: string;
  ObjPersonMasonryTxt_en?: string;
  ObjDurationTxt_de?: string;
  ObjDurationTxt_en?: string;
  ObjWorksCountTxt_de?: string;
  ObjWorksCountTxt_en?: string;
  ObjPersonWorksCountTxt_de?: string;
  ObjPersonWorksCountTxt_en?: string;

  // Provenance fields
  ObjProvenanceWithoutDateTxt_de?: string;
  ObjProvenanceWithoutDateTxt_en?: string;
  ObjAboutProvenanceTxt_de?: string | null;
  ObjAboutProvenanceTxt_en?: string | null;
  ObjProvenanceCategoryTxt_de?: string | null;
  ObjProvenanceCategoryTxt_en?: string | null;
  ObjProvenancePlaceholderTxt_de?: string | null;
  ObjProvenancePlaceholderTxt_en?: string | null;
  ObjProvenanceLitTxt?: string;

  // Special fields
  ObjEncodedIdTxt?: string;
  ObjBernerAmpelTxt_de?: string;
  ObjBernerAmpelTxt_en?: string;
  ObjLocationCountTxt?: number;

  // Reference structures
  ObjMultimediaRef?: RawModuleRef;
  ObjMultimediaMainImageRef?: RawMultimediaModuleRef;
  ObjPersonRef?: RawPersonModuleRef;
  ObjPersonMultipleRef?: RawPersonModuleRef;
  ObjContentDescriptionGrp?: RawContentDescription[];
  ObjObjectARef?: RawModuleRef;
  ObjObjectBRef?: RawModuleRef;
  ObjOwnershipGrp?: RawOwnership[];
  ObjObjectGroupRef?: RawObjectGroupModuleRef;
  ObjCurrentLocationGrp?: RawCurrentLocation[];
  ObjOwnershipStatusGrp?: RawOwnershipStatus[];
  ObjOnlineCollectionRef?: RawModuleRef;
  ObjObjectAMulRef?: unknown[];
  ObjObjectBMulRef?: unknown[];

  // Vocabulary fields
  ObjCategoryVoc?: unknown;
  ObjSystematicsVoc?: unknown;
}
