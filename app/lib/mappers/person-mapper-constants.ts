/**
 * Constants for person transformation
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

  // Person names and identification
  PERSON_NAME: 'PerPersonTxt',
  PERSON_SORT: 'PerPersonSortTxt',
  FIRST_NAME: 'PerFirstNameTxt',
  LAST_NAME: 'PerLastNameTxt',

  // Dates and life information
  DATE: 'PerDateTxt',
  BIRTH_YEAR: 'PerBirthYearTxt',
  DEATH_YEAR: 'PerDeathYearTxt',
  BIRTH_DATE: 'PerBirthDateTxt',
  DEATH_DATE: 'PerDeathDateTxt',
  BIRTH_PLACE: 'PerBirthPlaceTxt',
  DEATH_PLACE: 'PerDeathPlaceTxt',

  // External links and references
  GND_LINK: 'PerGNDLinkTxt',
  URL_GROUP: 'PerURLGrp',

  // Biographical information
  BIOGRAPHY: 'PerBiographyTxt',
  NATIONALITY: 'PerNationalityTxt',
  PROFESSION: 'PerProfessionTxt',
  TITLE: 'PerTitleTxt',

  // References
  OBJECT_REF: 'PerObjectRef',
  PERSON_REF: 'PerPersonRef',

  // Person-specific fields
  RELATION: 'RelationTxt',
  OBJ_DATE_YEAR_FROM: 'ObjDateYearFromTxt',
  OBJ_ON_VIEW: 'ObjOnViewBoo',
  OBJ_ADDRESS: 'ObjAddressTxt',
} as const;

export const MAGIC_VALUES = {
  // Default module names (using shared constants)
  MODULE_OBJECT: SHARED_MODULE_NAMES.OBJECT,
  MODULE_PERSON: SHARED_MODULE_NAMES.PERSON,

  // Language codes (using shared constants)
  LANGUAGE_GERMAN: LANGUAGE_CODES.GERMAN,
  LANGUAGE_ENGLISH: LANGUAGE_CODES.ENGLISH,
} as const;

// Re-export shared types and functions with consistent naming
export type { Lang };
export { LANGUAGES, createLangField, getFallbackLanguage };
