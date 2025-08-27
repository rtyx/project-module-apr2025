/**
 * Constants for artwork transformation
 * Centralizes field names and magic strings to improve maintainability
 */

export const FIELD_NAMES = {
  // Core identification
  ID: 'Id',
  OBJECT_ID: '_id',
  OBJECT_ID_PATH: '_id.$oid',
  LAST_MODIFIED: '__lastModified',
  INVENTORY_NUMBER: 'Inv. Nr.',

  // Title fields
  TITLE: 'ObjTitleTxt',
  TITLE_FURTHER: 'ObjTitleFurtherTxt',
  TITLE_DATE: 'ObjTitleDateTxt',

  // Date fields
  DATE: 'ObjDateTxt',
  DATE_SORT: 'ObjDateSortTxt',
  PERSON_SORT: 'ObjPersonSortTxt',

  // Display status
  ON_VIEW: 'ObjOnViewTxt',

  // Descriptions
  BRIEF_DESCRIPTION: 'ObjBriefDescriptionTxt',
  BRIEF_DESCRIPTION_SOURCE: 'ObjBriefDescriptionSourceTxt',

  // Technical details
  MATERIAL_TECHNIQUE: 'ObjMaterialTechniqueTxt',
  DIMENSIONS: 'ObjDimensionsTxt',
  CREDITLINE: 'ObjCreditlineTxt',
  INSCRIPTION: 'ObjInscriptionTxt',
  INSCRIPTIONS_MARKS: 'ObjInscriptionsMarks',

  // Edition and inventory
  EDITION_NUMBER: 'ObjEditionNrTxt',
  EDITION: 'ObjEditionTxt',
  OBJECT_NUMBER: 'ObjObjectNumberTxt',
  ACQUISITION_YEAR: 'ObjAcquisitionYearTxt',
  OTHER_NUMBER: 'ObjOtherNumberTxt',

  // Literature and location
  LITERATURE: 'ObjLiteratureTxt',
  CURRENT_LOCATION: 'ObjCurrentLocationTxt',

  // Boolean fields
  RECENT_ACQUISITION: 'ObjRecentAcquisitionBoo',
  MULTIPLE_PERSONS: 'ObjMultiplePersonsBoo',
  PROVENANCE_INTERNET_PUBLIC: 'ObjProvenanceInternetPublicBoo',

  // Person and work information
  PERSON_LIST: 'ObjPersonListTxt',
  PERSON_MASONRY: 'ObjPersonMasonryTxt',
  DURATION: 'ObjDurationTxt',
  WORKS_COUNT: 'ObjWorksCountTxt',
  PERSON_WORKS_COUNT: 'ObjPersonWorksCountTxt',

  // Provenance fields
  PROVENANCE_WITHOUT_DATE: 'ObjProvenanceWithoutDateTxt',
  ABOUT_PROVENANCE: 'ObjAboutProvenanceTxt',
  PROVENANCE_CATEGORY: 'ObjProvenanceCategoryTxt',
  PROVENANCE_PLACEHOLDER: 'ObjProvenancePlaceholderTxt',
  PROVENANCE_LIT: 'ObjProvenanceLitTxt',

  // Special fields
  ENCODED_ID: 'ObjEncodedIdTxt',
  BERNER_AMPEL: 'ObjBernerAmpelTxt',
  LOCATION_COUNT: 'ObjLocationCountTxt',

  // Reference structures
  MULTIMEDIA_REF: 'ObjMultimediaRef',
  MULTIMEDIA_MAIN_IMAGE_REF: 'ObjMultimediaMainImageRef',
  PERSON_REF: 'ObjPersonRef',
  PERSON_MULTIPLE_REF: 'ObjPersonMultipleRef',
  CONTENT_DESCRIPTION_GRP: 'ObjContentDescriptionGrp',
  OBJECT_A_REF: 'ObjObjectARef',
  OBJECT_B_REF: 'ObjObjectBRef',
  OWNERSHIP_GRP: 'ObjOwnershipGrp',
  OBJECT_GROUP_REF: 'ObjObjectGroupRef',
  CURRENT_LOCATION_GRP: 'ObjCurrentLocationGrp',
  OWNERSHIP_STATUS_GRP: 'ObjOwnershipStatusGrp',
  ONLINE_COLLECTION_REF: 'ObjOnlineCollectionRef',
  OBJECT_A_MUL_REF: 'ObjObjectAMulRef',
  OBJECT_B_MUL_REF: 'ObjObjectBMulRef',

  // Nested structure fields
  MODULE: 'ModuleTxt',
  TOTAL_SIZE: 'TotalSizeLnu',
  ITEMS: 'Items',
  REFERENCED_ID: 'ReferencedId',
  THUMBNAILS: 'Thumbnails',
  DEFAULT: 'DefaultBoo',
  SIZES: 'Sizes',
  PHOTOCREDIT: 'MulPhotocreditTxt',
  USAGE: 'MulUsageBoo',
  INTERNET_VOC: 'MulInternetVoc',
  NODE_ID: 'NodeId',
  LABEL: 'LabelTxt',
  PER_DATE: 'PerDateTxt',
  LINK_LABEL: 'LinkLabelTxt',
  SORT: 'SortLnu',
  PROVENANCE: 'ObjProvenanceTxt',
  SOURCE: 'ObjSourceTxt',
  SORT_OWNERSHIP: 'ObjSortLnu',

  // Content description fields
  ARTISTIC_CURRENC_VOC: 'ObjArtisticCurrencVoc',
  KEY_WORD_VOC: 'ObjKeyWordVoc',
  PLACE_GND_VOC: 'ObjPlaceGNDVoc',
  PERSON_TEXT: 'ObjPersonTxt',
  TYPE_VOC: 'ObjTypeVoc',

  // Location fields
  LOCATION_VOC: 'LocationVoc',
  LOCATION_TEXT: 'LocationTxt',
  LOCATION_ROOM_VOC: 'LocationRoomVoc',

  // Ownership status
  CATEGORY_VOC: 'CategoryVoc',

  // Thumbnail size fields
  EXTRA_SMALL_URI: 'ExtraSmallUri',
  SMALL_URI: 'SmallUri',
  MEDIUM_URI: 'MediumUri',
  LARGE_URI: 'LargeUri',
  EXTRA_LARGE_URI: 'ExtraLargeUri'
} as const;

export const MAGIC_VALUES = {
  // On view status values
  ON_VIEW_GERMAN: 'ausgestellt',
  ON_VIEW_ENGLISH: 'on display',

  // Default module names
  MODULE_MULTIMEDIA: 'Multimedia',
  MODULE_PERSON: 'Person',
  MODULE_OBJECT: 'Object',
  MODULE_OBJECT_GROUP: 'ObjectGroup',
  MODULE_ONLINE_COLLECTION: 'OnlineCollection',

  // Language codes
  LANGUAGE_GERMAN: 'de',
  LANGUAGE_ENGLISH: 'en'
} as const;

export const LANGUAGES = [MAGIC_VALUES.LANGUAGE_GERMAN, MAGIC_VALUES.LANGUAGE_ENGLISH] as const;

export type Language = typeof LANGUAGES[number];

/**
 * Creates a language-specific field name
 */
export function createLangField(fieldName: string, lang: Language): string {
  return `${fieldName}_${lang}`;
}

/**
 * Gets the fallback language for a given language
 */
export function getFallbackLanguage(lang: Language): Language {
  return lang === MAGIC_VALUES.LANGUAGE_GERMAN 
    ? MAGIC_VALUES.LANGUAGE_ENGLISH 
    : MAGIC_VALUES.LANGUAGE_GERMAN;
}