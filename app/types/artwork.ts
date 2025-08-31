/**
 * TypeScript interfaces matching the expected artwork transformation output format
 * Canonical museum object interface
 */

type Vocab = { id: number; label: string };

/**
 * Raw artwork data structure as received from the source system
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

/**
 * Base module reference structure
 */
export interface RawModuleRef {
  ModuleTxt?: string;
  TotalSizeLnu?: number;
  Items?: unknown[];
}

/**
 * Multimedia module with typed items
 */
export interface RawMultimediaModuleRef extends RawModuleRef {
  Items?: RawMultimediaItem[];
}

/**
 * Person module with typed items
 */
export interface RawPersonModuleRef extends RawModuleRef {
  Items?: RawPersonItem[];
}

/**
 * Object group module with typed items
 */
export interface RawObjectGroupModuleRef extends RawModuleRef {
  Items?: RawObjectGroupItem[];
}

/**
 * Raw multimedia item structure
 */
export interface RawMultimediaItem {
  ReferencedId?: number;
  Thumbnails?: RawThumbnail[];
  MulPhotocreditTxt?: string;
  MulUsageBoo?: boolean;
  MulInternetVoc?: {
    NodeId?: number;
    LabelTxt_de?: string;
    LabelTxt_en?: string;
  };
}

/**
 * Raw thumbnail structure
 */
export interface RawThumbnail {
  DefaultBoo?: boolean;
  __lastModified?: string;
  Sizes?: {
    ExtraSmallUri?: string;
    SmallUri?: string;
    MediumUri?: string;
    LargeUri?: string;
    ExtraLargeUri?: string;
  };
}

/**
 * Raw person item structure
 */
export interface RawPersonItem {
  PerDateTxt_de?: string;
  PerDateTxt_en?: string;
  LinkLabelTxt_de?: string;
  LinkLabelTxt_en?: string;
  ReferencedId?: number;
  SortLnu?: number | null;
}

/**
 * Raw content description structure
 */
export interface RawContentDescription {
  ObjArtisticCurrencVoc?: RawVocab;
  ObjKeyWordVoc?: RawVocab;
  ObjPlaceGNDVoc?: RawVocab;
  ObjPersonTxt_de?: string;
  ObjPersonTxt_en?: string;
  ObjTypeVoc?: RawVocab;
}

/**
 * Raw vocabulary structure
 */
export interface RawVocab {
  NodeId?: number;
  LabelTxt_de?: string;
  LabelTxt_en?: string;
}

/**
 * Raw ownership structure
 */
export interface RawOwnership {
  ObjProvenanceTxt?: string;
  ObjSourceTxt?: string | null;
  ObjSortLnu?: number;
}

/**
 * Raw object group item structure
 */
export interface RawObjectGroupItem {
  ReferencedId?: number;
}

/**
 * Raw current location structure
 */
export interface RawCurrentLocation {
  LocationVoc?: string | RawVocab;
  LocationTxt_de?: string;
  LocationTxt_en?: string;
  LocationRoomVoc?: RawVocab;
}

/**
 * Raw ownership status structure
 */
export interface RawOwnershipStatus {
  CategoryVoc?: RawVocab;
}

export interface Artwork {
  id: number;
  onView: boolean;

  title: string;
  titleFurther: string;
  titleDate: string;
  date: string;
  dateSort: string;
  personSort: string;

  briefDescription: string | null;
  briefDescriptionSource: string | null;

  materialTechnique: string;
  dimensions: string;
  creditline: string;
  inscription: string;
  inscriptionsMarks: string;

  editionNumber: string | null;
  edition: string | null;

  objectNumber: string;
  acquisitionYear: string;

  literature: string;

  currentLocationLabel: string;
  currentLocation: {
    location: string;
    room?: { nodeId: number; label: string };
    text: string;
  };

  recentAcquisition: boolean;
  personListLabel: string;
  personList?: string;
  personMasonry: string;
  multiplePersons: boolean;
  duration: string | null;

  objectWorksCount: string;
  personWorksCount: string;

  provenanceWithoutDate: string;
  aboutProvenance: string | null;
  provenanceCategory: string | null;
  provenancePlaceholder: string | null;
  provenanceInternetPublic: boolean;
  provenanceLit?: string;

  encodedId: string;
  otherNumber: string | null;

  bernerAmpel: string | null;
  locationCount: number;
  lastModified?: string;

  multimediaRef: {
    module: string;
    totalSizeLnu: number;
    items: unknown[];
  };

  multimediaMainImageRef: {
    module: string;
    totalSizeLnu: number;
    items: Array<{
      referencedId: number;
      thumbnails: Array<{
        default: boolean;
        sizes: {
          extraSmallUri: string;
          smallUri: string;
          mediumUri: string;
          largeUri: string;
          extraLargeUri?: string;
        };
        lastModified?: string;
      }>;
      photocredit: string;
      usage: boolean;
      internetVoc: { nodeId: number; label: string };
    }>;
  };

  personRef: {
    module: string;
    totalSizeLnu: number;
    items: Array<{
      perDate: string;
      linkLabel: string;
      referencedId: number;
      sort?: number | null;
    }>;
  };

  personMultipleRef: {
    module: string;
    totalSizeLnu: number;
    items: Array<{
      perDate: string;
      linkLabel: string;
      referencedId: number;
      sort?: number | null;
    }>;
  };

  contentDescription: Array<{
    artisticCurrencVoc?: Vocab | null;
    keyWordVoc?: Vocab | null;
    placeGNDVoc?: Vocab | null;
    person?: string;
    typeVoc?: Vocab | null;
  }>;

  objectARef: { module: string; totalSizeLnu: number; items: unknown[] };
  objectBRef: { module: string; totalSizeLnu: number; items: unknown[] };

  ownership: Array<{
    provenance: string;
    source: string | null;
    sort: number;
  }>;

  objectGroupRef: {
    module: string;
    totalSizeLnu: number;
    items: Array<{ referencedId: number }>;
  };

  ownershipStatus: Array<{ categoryVoc?: Vocab | null }>;

  onlineCollectionRef: {
    module: string;
    totalSizeLnu: number;
    items: unknown[];
  };
  objectAMulRef: unknown[];
  objectBMulRef: unknown[];

  // Optional extras that may appear in some records:
  inventoryNumber?: string;
}

// Export the Vocab type as well
export type { Vocab };

// Extract content description interface for reuse
export interface ContentDescriptionItem {
  artisticCurrencVoc?: Vocab | null;
  keyWordVoc?: Vocab | null;
  placeGNDVoc?: Vocab | null;
  person?: string;
  typeVoc?: Vocab | null;
}
