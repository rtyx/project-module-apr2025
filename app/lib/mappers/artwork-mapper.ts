import {
  RawArtworkData,
  RawContentDescription,
  RawCurrentLocation,
  RawMultimediaItem,
  RawOwnership,
  RawOwnershipStatus,
  RawPersonItem,
} from '@/ingest/mongodb/types/artwork';
import get from 'lodash/get.js';
import map from 'lodash/map.js';
import sortBy from 'lodash/sortBy.js';
import { Artwork, Vocab } from '../../types/artwork';
import {
  createLangField,
  FIELD_NAMES,
  getFallbackLanguage,
  Lang,
  MAGIC_VALUES,
} from './artwork-mapper-constants';

/**
 * Transform raw artwork data into structured Artwork format
 * @param raw - Raw artwork data from the source system
 * @param lang - Target language for localized fields (defaults to German)
 * @returns Fully transformed Artwork object
 */
export function transformArtwork(
  raw: RawArtworkData,
  lang: Lang = MAGIC_VALUES.LANGUAGE_GERMAN
): Artwork {
  return {
    // Core identification
    id: extractId(raw),
    onView: parseOnViewStatus(raw, lang),
    lastModified: raw.__lastModified,

    // Basic information
    ...transformBasicFields(raw, lang),

    // Technical details
    ...transformTechnicalFields(raw, lang),

    // Location and status
    ...transformLocationFields(raw, lang),

    // Person and work information
    ...transformPersonFields(raw, lang),

    // Provenance information
    ...transformProvenanceFields(raw, lang),

    // Special fields
    ...transformSpecialFields(raw, lang),

    // Reference structures
    ...transformReferenceStructures(raw, lang),

    // Optional extras
    inventoryNumber: raw[FIELD_NAMES.INVENTORY_NUMBER],

    // Required properties
    imageUrl: extractImageUrl(raw),
    movements: extractMovements(raw, lang),
    personsDisplay: extractPersonsDisplay(raw, lang),
    persons: extractPersons(raw),
  };
}

/**
 * Helper function to safely get nested values with proper typing
 */
function safeGet<T>(obj: any, path: string, defaultValue?: T): T {
  return get(obj, path, defaultValue) as T;
}

/**
 * Helper function to pick a language-specific field with fallback
 */
function pickLangField<T>(
  obj: any,
  fieldPrefix: string,
  lang: Lang,
  defaultValue?: T
): T | undefined {
  const primaryField = safeGet(obj, createLangField(fieldPrefix, lang), defaultValue);
  if (primaryField !== undefined && primaryField !== '' && typeof primaryField !== 'object') {
    return primaryField;
  }
  const fallbackField = safeGet(
    obj,
    createLangField(fieldPrefix, getFallbackLanguage(lang)),
    defaultValue
  );
  return fallbackField !== '' && typeof fallbackField !== 'object' ? fallbackField : defaultValue;
}

/**
 * Extract and validate artwork ID from various possible sources
 */
function extractId(raw: RawArtworkData): number {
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

  throw new Error('No valid ID found in artwork data');
}

/**
 * Parse on-view status with language awareness
 */
function parseOnViewStatus(raw: RawArtworkData, lang: Lang): boolean {
  const onViewText = (pickLangField(raw, FIELD_NAMES.ON_VIEW, lang, '') || '').toLowerCase();

  if (lang === MAGIC_VALUES.LANGUAGE_GERMAN) {
    return onViewText === MAGIC_VALUES.ON_VIEW_GERMAN;
  } else {
    return onViewText === MAGIC_VALUES.ON_VIEW_ENGLISH;
  }
}

/**
 * Transform basic artwork fields
 */
function transformBasicFields(raw: RawArtworkData, lang: Lang) {
  return {
    title: raw.ObjTitleTxt || '',
    titleFurther: pickLangField(raw, FIELD_NAMES.TITLE_FURTHER, lang, '') || '',
    titleDate: pickLangField(raw, FIELD_NAMES.TITLE_DATE, lang, '') || '',
    date: pickLangField(raw, FIELD_NAMES.DATE, lang, '') || '',
    dateSort: raw.ObjDateSortTxt || '',
    personSort: raw.ObjPersonSortTxt || '',
    briefDescription: pickLangField(raw, FIELD_NAMES.BRIEF_DESCRIPTION, lang, null) as
      | string
      | null,
    briefDescriptionSource: pickLangField(raw, FIELD_NAMES.BRIEF_DESCRIPTION_SOURCE, lang, null) as
      | string
      | null,
    literature: raw.ObjLiteratureTxt || '',
  };
}

/**
 * Transform technical fields (materials, dimensions, etc.)
 */
function transformTechnicalFields(raw: RawArtworkData, lang: Lang) {
  return {
    materialTechnique: pickLangField(raw, FIELD_NAMES.MATERIAL_TECHNIQUE, lang, '') || '',
    dimensions: pickLangField(raw, FIELD_NAMES.DIMENSIONS, lang, '') || '',
    creditline: pickLangField(raw, FIELD_NAMES.CREDITLINE, lang, '') || '',
    inscription: pickLangField(raw, FIELD_NAMES.INSCRIPTION, lang, '') || '',
    inscriptionsMarks: pickLangField(raw, FIELD_NAMES.INSCRIPTIONS_MARKS, lang, '') || '',
    editionNumber: raw.ObjEditionNrTxt || null,
    edition: raw.ObjEditionTxt || null,
    objectNumber: raw.ObjObjectNumberTxt || raw[FIELD_NAMES.INVENTORY_NUMBER] || '',
    acquisitionYear: raw.ObjAcquisitionYearTxt || '',
  };
}

/**
 * Transform location and status fields
 */
function transformLocationFields(raw: RawArtworkData, lang: Lang) {
  return {
    currentLocationLabel: raw.ObjCurrentLocationTxt || '',
    currentLocation: transformCurrentLocation(raw, lang),
    recentAcquisition: raw.ObjRecentAcquisitionBoo || false,
    locationCount: raw.ObjLocationCountTxt || 0,
  };
}

/**
 * Transform person-related fields
 */
function transformPersonFields(raw: RawArtworkData, lang: Lang) {
  return {
    personListLabel: pickLangField(raw, FIELD_NAMES.PERSON_LIST, lang, '') || '',
    personList: pickLangField<string>(raw, FIELD_NAMES.PERSON_LIST, lang),
    personMasonry: pickLangField(raw, FIELD_NAMES.PERSON_MASONRY, lang, '') || '',
    multiplePersons: raw.ObjMultiplePersonsBoo || false,
    duration: pickLangField(raw, FIELD_NAMES.DURATION, lang, null) as string | null,
    objectWorksCount: pickLangField(raw, FIELD_NAMES.WORKS_COUNT, lang, '') || '',
    personWorksCount: pickLangField(raw, FIELD_NAMES.PERSON_WORKS_COUNT, lang, '') || '',
  };
}

/**
 * Transform provenance-related fields
 */
function transformProvenanceFields(raw: RawArtworkData, lang: Lang) {
  return {
    provenanceWithoutDate: pickLangField(raw, FIELD_NAMES.PROVENANCE_WITHOUT_DATE, lang, '') || '',
    aboutProvenance: pickLangField(raw, FIELD_NAMES.ABOUT_PROVENANCE, lang, null) as string | null,
    provenanceCategory: pickLangField(raw, FIELD_NAMES.PROVENANCE_CATEGORY, lang, null) as
      | string
      | null,
    provenancePlaceholder: pickLangField(raw, FIELD_NAMES.PROVENANCE_PLACEHOLDER, lang, null) as
      | string
      | null,
    provenanceInternetPublic: raw.ObjProvenanceInternetPublicBoo || false,
    provenanceLit: raw.ObjProvenanceLitTxt,
  };
}

/**
 * Transform special fields (encoded ID, etc.)
 */
function transformSpecialFields(raw: RawArtworkData, lang: Lang) {
  return {
    encodedId: raw.ObjEncodedIdTxt || '',
    otherNumber: raw.ObjOtherNumberTxt || null,
    bernerAmpel: pickLangField(raw, FIELD_NAMES.BERNER_AMPEL, lang, null) as string | null,
  };
}

/**
 * Transform all reference structures
 */
function transformReferenceStructures(raw: RawArtworkData, lang: Lang) {
  return {
    multimediaRef: createModuleRef(raw.ObjMultimediaRef, MAGIC_VALUES.MODULE_MULTIMEDIA),
    multimediaMainImageRef: {
      module: safeGet(
        raw.ObjMultimediaMainImageRef,
        FIELD_NAMES.MODULE,
        MAGIC_VALUES.MODULE_MULTIMEDIA
      ),
      totalSizeLnu: safeGet(raw.ObjMultimediaMainImageRef, FIELD_NAMES.TOTAL_SIZE, 0),
      items: transformMultimediaItems(
        safeGet(raw.ObjMultimediaMainImageRef, FIELD_NAMES.ITEMS, []),
        lang
      ),
    },
    personRef: {
      module: safeGet(raw.ObjPersonRef, FIELD_NAMES.MODULE, MAGIC_VALUES.MODULE_PERSON),
      totalSizeLnu: safeGet(raw.ObjPersonRef, FIELD_NAMES.TOTAL_SIZE, 0),
      items: transformPersonItems(safeGet(raw.ObjPersonRef, FIELD_NAMES.ITEMS, []), lang),
    },
    personMultipleRef: {
      module: safeGet(raw.ObjPersonMultipleRef, FIELD_NAMES.MODULE, MAGIC_VALUES.MODULE_PERSON),
      totalSizeLnu: safeGet(raw.ObjPersonMultipleRef, FIELD_NAMES.TOTAL_SIZE, 0),
      items: transformPersonItems(safeGet(raw.ObjPersonMultipleRef, FIELD_NAMES.ITEMS, []), lang),
    },
    contentDescription: transformContentDescription(raw.ObjContentDescriptionGrp || [], lang),
    objectARef: createModuleRef(raw.ObjObjectARef, MAGIC_VALUES.MODULE_OBJECT),
    objectBRef: createModuleRef(raw.ObjObjectBRef, MAGIC_VALUES.MODULE_OBJECT),
    ownership: transformOwnership(raw.ObjOwnershipGrp || []),
    objectGroupRef: {
      module: safeGet(raw.ObjObjectGroupRef, FIELD_NAMES.MODULE, MAGIC_VALUES.MODULE_OBJECT_GROUP),
      totalSizeLnu: safeGet(raw.ObjObjectGroupRef, FIELD_NAMES.TOTAL_SIZE, 0),
      items: map(safeGet(raw.ObjObjectGroupRef, FIELD_NAMES.ITEMS, []), (item: any) => ({
        referencedId: safeGet(item, FIELD_NAMES.REFERENCED_ID, 0),
      })),
    },
    ownershipStatus: transformOwnershipStatus(raw.ObjOwnershipStatusGrp || [], lang),
    onlineCollectionRef: createModuleRef(
      raw.ObjOnlineCollectionRef,
      MAGIC_VALUES.MODULE_ONLINE_COLLECTION
    ),
    objectAMulRef: raw.ObjObjectAMulRef || [],
    objectBMulRef: raw.ObjObjectBMulRef || [],
  };
}

/**
 * Create a basic module reference structure
 */
function createModuleRef(moduleData: any, defaultModule: string) {
  return {
    module: safeGet(moduleData, FIELD_NAMES.MODULE, defaultModule),
    totalSizeLnu: safeGet(moduleData, FIELD_NAMES.TOTAL_SIZE, 0),
    items: safeGet(moduleData, FIELD_NAMES.ITEMS, []),
  };
}

/**
 * Transform multimedia items with proper typing
 */
function transformMultimediaItems(items: RawMultimediaItem[], lang: Lang) {
  return map(items, item => ({
    referencedId: item.ReferencedId || 0,
    thumbnails: map(item.Thumbnails || [], thumb => ({
      default: thumb.DefaultBoo || false,
      lastModified: thumb.__lastModified,
      sizes: {
        extraSmallUri: safeGet(thumb.Sizes, FIELD_NAMES.EXTRA_SMALL_URI, ''),
        smallUri: safeGet(thumb.Sizes, FIELD_NAMES.SMALL_URI, ''),
        mediumUri: safeGet(thumb.Sizes, FIELD_NAMES.MEDIUM_URI, ''),
        largeUri: safeGet(thumb.Sizes, FIELD_NAMES.LARGE_URI, ''),
        extraLargeUri: safeGet(thumb.Sizes, FIELD_NAMES.EXTRA_LARGE_URI, ''),
      },
    })),
    photocredit: item.MulPhotocreditTxt || '',
    usage: item.MulUsageBoo || false,
    internetVoc: {
      nodeId: item.MulInternetVoc?.NodeId || 0,
      label: pickLangField(item.MulInternetVoc || {}, FIELD_NAMES.LABEL, lang, '') || '',
    },
  }));
}

/**
 * Transform person reference items with proper typing
 */
function transformPersonItems(items: RawPersonItem[], lang: Lang) {
  return map(items, item => ({
    perDate: pickLangField(item, FIELD_NAMES.PER_DATE, lang, '') || '',
    linkLabel: pickLangField(item, FIELD_NAMES.LINK_LABEL, lang, '') || '',
    referencedId: item.ReferencedId || 0,
    sort: item.SortLnu || null,
  }));
}

/**
 * Transform ownership information with sorting
 */
function transformOwnership(items: RawOwnership[] = []) {
  if (!items || items.length === 0) {
    return [];
  }

  const mapped = map(items, item => ({
    provenance: item.ObjProvenanceTxt || '',
    source: item.ObjSourceTxt || null,
    sort: item.ObjSortLnu || 0,
  }));
  return sortBy(mapped, 'sort');
}

/**
 * Transform content description items
 */
function transformContentDescription(items: RawContentDescription[], lang: Lang) {
  if (!items || items.length === 0) {
    return [];
  }

  return map(items, item => ({
    artisticCurrencVoc: transformVocab(item.ObjArtisticCurrencVoc, lang),
    keyWordVoc: transformVocab(item.ObjKeyWordVoc, lang),
    placeGNDVoc: transformVocab(item.ObjPlaceGNDVoc, lang),
    person: pickLangField(item, FIELD_NAMES.PERSON_TEXT, lang, ''),
    typeVoc: transformVocab(item.ObjTypeVoc, lang),
  }));
}

/**
 * Transform vocabulary items with consistent structure
 */
function transformVocab(vocabItem: any, lang: Lang): Vocab | null {
  if (!vocabItem) {
    return null;
  }

  return {
    id: vocabItem.NodeId || 0,
    label: pickLangField(vocabItem, FIELD_NAMES.LABEL, lang, '') || '',
  };
}

/**
 * Transform ownership status items
 */
function transformOwnershipStatus(items: RawOwnershipStatus[], lang: Lang) {
  if (!items || items.length === 0) {
    return [];
  }

  return map(items, item => ({
    categoryVoc: transformVocab(item.CategoryVoc, lang),
  }));
}

/**
 * Transform current location with proper structure
 */
function transformCurrentLocation(raw: RawArtworkData, lang: Lang) {
  const locationGroup = safeGet(raw, 'ObjCurrentLocationGrp[0]', {}) as RawCurrentLocation;

  return {
    location: (() => {
      if (typeof locationGroup.LocationVoc === 'string') {
        return locationGroup.LocationVoc;
      }
      if (locationGroup.LocationVoc) {
        return pickLangField(locationGroup.LocationVoc, FIELD_NAMES.LABEL, lang, '') || '';
      }
      return pickLangField(locationGroup, FIELD_NAMES.LOCATION_TEXT, lang, '') || '';
    })(),
    room: locationGroup.LocationRoomVoc
      ? {
          nodeId: locationGroup.LocationRoomVoc.NodeId || 0,
          label: pickLangField(locationGroup.LocationRoomVoc, FIELD_NAMES.LABEL, lang, '') || '',
        }
      : undefined,
    text: pickLangField(locationGroup, FIELD_NAMES.LOCATION_TEXT, lang, '') || '',
  };
}

/**
 * Extract image URL from raw data
 */
function extractImageUrl(raw: any): string | null {
  const multimediaRef = raw[FIELD_NAMES.MULTIMEDIA_MAIN_IMAGE_REF];
  if (multimediaRef?.Items?.[0]?.FileReference) {
    return multimediaRef.Items[0].FileReference;
  }
  return null;
}

/**
 * Extract movements from raw data
 */
function extractMovements(raw: any, lang: Lang): string[] {
  const movements = raw[FIELD_NAMES.ARTISTIC_CURRENC_VOC];
  if (!Array.isArray(movements)) return [];

  return movements
    .map((movement: any) => {
      const labelField = lang === 'en' ? 'LabelTxt_en' : 'LabelTxt_de';
      return movement[labelField] || movement.LabelTxt_de || movement.LabelTxt_en;
    })
    .filter(Boolean);
}

/**
 * Extract persons display string from raw data
 */
function extractPersonsDisplay(raw: any, lang: Lang): string {
  const personRef = raw[FIELD_NAMES.PERSON_REF];
  if (!personRef?.Items || !Array.isArray(personRef.Items)) return '';

  return personRef.Items.map((person: any) => {
    const nameField = lang === 'en' ? 'NameTxt_en' : 'NameTxt_de';
    return person[nameField] || person.NameTxt_de || person.NameTxt_en;
  })
    .filter(Boolean)
    .join(', ');
}

/**
 * Extract person IDs from raw data
 */
function extractPersons(raw: any): number[] {
  const personRef = raw[FIELD_NAMES.PERSON_REF];
  if (!personRef?.Items || !Array.isArray(personRef.Items)) return [];

  return personRef.Items.map((person: any) => person.ReferencedId || 0).filter(
    (id: number) => id > 0
  );
}
