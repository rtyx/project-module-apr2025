/**
 * TypeScript interfaces for person data transformation
 * Defines both raw input and transformed output formats
 */

type Vocab = { id: number; label: string };

/**
 * Raw person data structure as received from the source system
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

/**
 * Raw person URL structure
 */
export interface RawPersonURL {
  ObjAddressTxt_de?: string;
  ObjAddressTxt_en?: string;
}

/**
 * Raw object module with typed items for person's artworks
 */
export interface RawObjectModuleRef {
  ModuleTxt?: string;
  TotalSizeLnu?: number;
  Items?: RawObjectItem[];
}

/**
 * Raw object item structure (artworks by this person)
 */
export interface RawObjectItem {
  ReferencedId?: number;
  ObjDateYearFromTxt?: string;
  ObjOnViewBoo?: boolean;
  LinkLabelTxt_de?: string;
  LinkLabelTxt_en?: string;
  Thumbnails?: RawThumbnail[];
}

/**
 * Raw person module for person relationships
 */
export interface RawPersonModuleRef {
  ModuleTxt?: string;
  TotalSizeLnu?: number;
  Items?: RawPersonRelationItem[];
}

/**
 * Raw person relation item
 */
export interface RawPersonRelationItem {
  ReferencedId?: number;
  LinkLabelTxt_de?: string;
  LinkLabelTxt_en?: string;
  RelationTxt_de?: string;
  RelationTxt_en?: string;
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
 * Transformed Person interface - the clean output format
 */
export interface Person {
  id: number;
  lastModified?: string;

  // Names and identification
  name: string;
  nameSort: string;
  firstName?: string;
  lastName?: string;

  // Life dates and places
  dates: string;
  birthYear?: number;
  deathYear?: number;
  birthDate?: string;
  deathDate?: string;
  birthPlace?: string;
  deathPlace?: string;

  // Biography and details
  biography?: string;
  nationality?: string;
  profession?: string;
  title?: string;

  // External links
  gndLink?: string;
  externalUrls: Array<{
    url: string;
    label: string;
  }>;

  // Related artworks
  artworksRef: {
    module: string;
    totalSizeLnu: number;
    items: Array<{
      referencedId: number;
      dateYear?: string;
      onView: boolean;
      title: string;
      thumbnails: Array<{
        default: boolean;
        lastModified?: string;
        sizes: {
          extraSmallUri: string;
          smallUri: string;
          mediumUri: string;
          largeUri: string;
          extraLargeUri?: string;
        };
      }>;
    }>;
  };

  // Related persons
  personsRef: {
    module: string;
    totalSizeLnu: number;
    items: Array<{
      referencedId: number;
      name: string;
      relation?: string;
    }>;
  };
}

// Export the Vocab type as well
export type { Vocab };
