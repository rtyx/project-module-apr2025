/**
 * Shared constants for all transforms
 * Provides unified language handling and common field mappings
 */

export const LANGUAGE_CODES = {
  GERMAN: 'de',
  ENGLISH: 'en',
} as const;

export const LANGUAGES = [
  LANGUAGE_CODES.GERMAN,
  LANGUAGE_CODES.ENGLISH,
] as const;

export type Lang = (typeof LANGUAGES)[number];

/**
 * Creates a language-specific field name
 */
export function createLangField(fieldName: string, lang: Lang): string {
  return `${fieldName}_${lang}`;
}

/**
 * Gets the fallback language for a given language
 */
export function getFallbackLanguage(lang: Lang): Lang {
  return lang === LANGUAGE_CODES.GERMAN
    ? LANGUAGE_CODES.ENGLISH
    : LANGUAGE_CODES.GERMAN;
}

export const SHARED_MODULE_NAMES = {
  MULTIMEDIA: 'Multimedia',
  PERSON: 'Person',
  OBJECT: 'Object',
  OBJECT_GROUP: 'ObjectGroup',
  ONLINE_COLLECTION: 'OnlineCollection',
} as const;

export const SHARED_FIELD_NAMES = {
  // Core identification
  ID: 'Id',
  OBJECT_ID: '_id',
  OBJECT_ID_PATH: '_id.$oid',
  LAST_MODIFIED: '__lastModified',

  // Nested structure fields (common to all transforms)
  MODULE: 'ModuleTxt',
  TOTAL_SIZE: 'TotalSizeLnu',
  ITEMS: 'Items',
  REFERENCED_ID: 'ReferencedId',
  THUMBNAILS: 'Thumbnails',
  DEFAULT: 'DefaultBoo',
  SIZES: 'Sizes',
  LINK_LABEL: 'LinkLabelTxt',
  SORT: 'SortLnu',
  LABEL: 'LabelTxt',
  NODE_ID: 'NodeId',

  // Thumbnail size fields
  EXTRA_SMALL_URI: 'ExtraSmallUri',
  SMALL_URI: 'SmallUri',
  MEDIUM_URI: 'MediumUri',
  LARGE_URI: 'LargeUri',
  EXTRA_LARGE_URI: 'ExtraLargeUri',
} as const;
