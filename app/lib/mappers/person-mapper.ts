/**
 * Person transformation with strong typing and modular design
 */
import { Person } from '@/app/types/person';
import {
  RawObjectItem,
  RawPersonData,
  RawPersonRelationItem,
  RawThumbnail,
} from '@/ingest/mongodb/types/person';
import get from 'lodash/get.js';
import map from 'lodash/map.js';
import {
  createLangField,
  FIELD_NAMES,
  getFallbackLanguage,
  Lang,
  MAGIC_VALUES,
} from './person-mapper-constants';

/**
 * Transform raw person data into structured Person format
 * @param raw - Raw person data from the source system
 * @param lang - Target language for localized fields (defaults to German)
 * @returns Fully transformed Person object
 */
export function transformPerson(
  raw: RawPersonData,
  lang: Lang = MAGIC_VALUES.LANGUAGE_GERMAN
): Person {
  return {
    // Core identification
    id: extractPersonId(raw),
    lastModified: raw.__lastModified,

    // Names and identification
    ...transformPersonNames(raw, lang),

    // Life dates and places
    ...transformPersonDates(raw, lang),

    // Biography and details
    ...transformPersonBio(raw, lang),

    // External links
    ...transformPersonLinks(raw, lang),

    // Related references
    ...transformPersonReferences(raw, lang),
  };
}

/**
 * Helper function to safely get nested values with proper typing
 */
function safePersonGet<T>(obj: any, path: string, defaultValue?: T): T {
  return get(obj, path, defaultValue) as T;
}

/**
 * Helper function to pick language-specific field with fallback
 */
function pickPersonLangField<T>(
  obj: any,
  fieldPrefix: string,
  lang: Lang,
  defaultValue?: T
): T | undefined {
  const primaryField = safePersonGet(
    obj,
    createLangField(fieldPrefix, lang),
    defaultValue
  );
  if (primaryField !== undefined && primaryField !== '') {
    return primaryField;
  }
  const fallbackField = safePersonGet(
    obj,
    createLangField(fieldPrefix, getFallbackLanguage(lang)),
    defaultValue
  );
  return fallbackField !== '' ? fallbackField : defaultValue;
}

/**
 * Extract and validate person ID from various possible sources
 */
function extractPersonId(raw: RawPersonData): number {
  // Try direct ID first
  if (raw.Id !== undefined) {
    return raw.Id;
  }

  // Try ObjectId conversion
  if (raw._id?.$oid) {
    // Convert ObjectId to number (use last 8 chars as hex)
    const converted = parseInt(raw._id.$oid.slice(-8), 16);
    if (!isNaN(converted)) {
      return converted;
    }
  }

  throw new Error('No valid ID found in person data');
}

/**
 * Transform person names and identification
 */
function transformPersonNames(raw: RawPersonData, lang: Lang) {
  return {
    name: pickPersonLangField(raw, FIELD_NAMES.PERSON_NAME, lang, '') || '',
    nameSort: raw.PerPersonSortTxt || '',
    firstName: raw.PerFirstNameTxt,
    lastName: raw.PerLastNameTxt,
  };
}

/**
 * Transform person dates and life information
 */
function transformPersonDates(raw: RawPersonData, lang: Lang) {
  return {
    dates: pickPersonLangField(raw, FIELD_NAMES.DATE, lang, '') || '',
    birthYear: raw.PerBirthYearTxt,
    deathYear: raw.PerDeathYearTxt,
    birthDate: raw.PerBirthDateTxt,
    deathDate: raw.PerDeathDateTxt,
    birthPlace: raw.PerBirthPlaceTxt,
    deathPlace: raw.PerDeathPlaceTxt,
  };
}

/**
 * Transform person biographical information
 */
function transformPersonBio(raw: RawPersonData, lang: Lang) {
  return {
    biography: pickPersonLangField(
      raw,
      FIELD_NAMES.BIOGRAPHY,
      lang,
      undefined
    ) as string | undefined,
    nationality: pickPersonLangField(
      raw,
      FIELD_NAMES.NATIONALITY,
      lang,
      undefined
    ) as string | undefined,
    profession: pickPersonLangField(
      raw,
      FIELD_NAMES.PROFESSION,
      lang,
      undefined
    ) as string | undefined,
    title: pickPersonLangField(raw, FIELD_NAMES.TITLE, lang, undefined) as
      | string
      | undefined,
  };
}

/**
 * Transform person external links
 */
function transformPersonLinks(raw: RawPersonData, lang: Lang) {
  const externalUrls: Array<{ url: string; label: string }> = [];

  // Process URL group if present
  if (raw.PerURLGrp && Array.isArray(raw.PerURLGrp)) {
    raw.PerURLGrp.forEach(urlItem => {
      const urlText = pickPersonLangField(
        urlItem,
        FIELD_NAMES.OBJ_ADDRESS,
        lang,
        ''
      ) as string;
      if (urlText && typeof urlText === 'string') {
        // Extract URL and label from HTML link
        const match = urlText.match(/<a[^>]*href="([^"]*)"[^>]*>([^<]*)<\/a>/);
        if (match) {
          externalUrls.push({
            url: match[1],
            label: match[2],
          });
        } else {
          // Fallback for non-HTML format
          externalUrls.push({
            url: urlText,
            label: urlText,
          });
        }
      }
    });
  }

  // Process GND link to ensure proper security attributes
  let gndLink = raw.PerGNDLinkTxt;
  if (gndLink && typeof gndLink === 'string') {
    // Add rel="noopener noreferrer" if target="_blank" is present but rel is missing
    if (gndLink.includes('target="_blank"') && !gndLink.includes('rel=')) {
      gndLink = gndLink.replace(
        'target="_blank"',
        'target="_blank" rel="noopener noreferrer"'
      );
    }
  }

  return {
    gndLink,
    externalUrls,
  };
}

/**
 * Transform person references (artworks and related persons)
 */
function transformPersonReferences(raw: RawPersonData, lang: Lang) {
  return {
    artworksRef: transformPersonArtworksRef(raw, lang),
    personsRef: transformPersonPersonsRef(raw, lang),
  };
}

/**
 * Transform person's artworks reference
 */
function transformPersonArtworksRef(raw: RawPersonData, lang: Lang) {
  const objectRef = raw.PerObjectRef;

  return {
    module: safePersonGet(
      objectRef,
      FIELD_NAMES.MODULE,
      MAGIC_VALUES.MODULE_OBJECT
    ),
    totalSizeLnu: safePersonGet(objectRef, FIELD_NAMES.TOTAL_SIZE, 0),
    items: transformPersonObjectItems(
      safePersonGet(objectRef, FIELD_NAMES.ITEMS, []),
      lang
    ),
  };
}

/**
 * Transform person's related persons reference
 */
function transformPersonPersonsRef(raw: RawPersonData, lang: Lang) {
  const personRef = raw.PerPersonRef;

  return {
    module: safePersonGet(
      personRef,
      FIELD_NAMES.MODULE,
      MAGIC_VALUES.MODULE_PERSON
    ),
    totalSizeLnu: safePersonGet(personRef, FIELD_NAMES.TOTAL_SIZE, 0),
    items: transformPersonRelationItems(
      safePersonGet(personRef, FIELD_NAMES.ITEMS, []),
      lang
    ),
  };
}

/**
 * Transform object items (artworks by this person)
 */
function transformPersonObjectItems(items: RawObjectItem[] = [], lang: Lang) {
  return map(items, item => ({
    referencedId: item.ReferencedId || 0,
    dateYear: item.ObjDateYearFromTxt,
    onView: item.ObjOnViewBoo || false,
    title: pickPersonLangField(item, FIELD_NAMES.LINK_LABEL, lang, '') || '',
    thumbnails: map(item.Thumbnails || [], thumb =>
      transformPersonThumbnail(thumb)
    ),
  }));
}

/**
 * Transform person relation items
 */
function transformPersonRelationItems(
  items: RawPersonRelationItem[] = [],
  lang: Lang
) {
  return map(items, item => ({
    referencedId: item.ReferencedId || 0,
    name: pickPersonLangField(item, FIELD_NAMES.LINK_LABEL, lang, '') || '',
    relation: pickPersonLangField(item, FIELD_NAMES.RELATION, lang) as
      | string
      | undefined,
  }));
}

/**
 * Transform thumbnail with proper structure
 */
function transformPersonThumbnail(thumb: RawThumbnail) {
  return {
    default: thumb.DefaultBoo || false,
    lastModified: thumb.__lastModified,
    sizes: {
      extraSmallUri: safePersonGet(
        thumb.Sizes,
        FIELD_NAMES.EXTRA_SMALL_URI,
        ''
      ),
      smallUri: safePersonGet(thumb.Sizes, FIELD_NAMES.SMALL_URI, ''),
      mediumUri: safePersonGet(thumb.Sizes, FIELD_NAMES.MEDIUM_URI, ''),
      largeUri: safePersonGet(thumb.Sizes, FIELD_NAMES.LARGE_URI, ''),
      extraLargeUri: safePersonGet(
        thumb.Sizes,
        FIELD_NAMES.EXTRA_LARGE_URI,
        undefined
      ) as string | undefined,
    },
  };
}
