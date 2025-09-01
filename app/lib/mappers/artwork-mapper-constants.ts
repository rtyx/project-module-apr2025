/**
 * Constants for artwork transformation
 * Centralizes field names and magic strings to improve maintainability
 */

import {
  Lang,
  LANGUAGE_CODES,
  LANGUAGES,
  createLangField,
  getFallbackLanguage,
  SHARED_MODULE_NAMES,
  SHARED_FIELD_NAMES,
} from './shared-constants';

export const FIELD_NAMES = {
  ...SHARED_FIELD_NAMES,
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

  // Artwork-specific nested fields
  PHOTOCREDIT: 'MulPhotocreditTxt',
  USAGE: 'MulUsageBoo',
  INTERNET_VOC: 'MulInternetVoc',
  PER_DATE: 'PerDateTxt',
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
} as const;

export const MAGIC_VALUES = {
  // On view status values
  ON_VIEW_GERMAN: 'ausgestellt',
  ON_VIEW_ENGLISH: 'on display',

  // Default module names (using shared constants)
  MODULE_MULTIMEDIA: SHARED_MODULE_NAMES.MULTIMEDIA,
  MODULE_PERSON: SHARED_MODULE_NAMES.PERSON,
  MODULE_OBJECT: SHARED_MODULE_NAMES.OBJECT,
  MODULE_OBJECT_GROUP: SHARED_MODULE_NAMES.OBJECT_GROUP,
  MODULE_ONLINE_COLLECTION: SHARED_MODULE_NAMES.ONLINE_COLLECTION,

  // Language codes (using shared constants)
  LANGUAGE_GERMAN: LANGUAGE_CODES.GERMAN,
  LANGUAGE_ENGLISH: LANGUAGE_CODES.ENGLISH,
} as const;

// Re-export shared types and functions with consistent naming
export type { Lang };
export { LANGUAGES, createLangField, getFallbackLanguage };
