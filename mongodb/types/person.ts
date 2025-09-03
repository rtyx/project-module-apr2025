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
