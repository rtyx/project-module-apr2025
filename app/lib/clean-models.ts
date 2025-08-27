export type Lang = 'en' | 'de' | 'aa' | 'ab' | (string & {});

/* -------------------- core helpers -------------------- */

/** Try a set of candidate keys on an object and return the first non-empty string. */
export function pickFirstString<T extends Record<string, unknown>>(
  src: T | undefined,
  ...candidates: (keyof T)[]
): string | undefined {
  if (!src) return undefined;
  for (const k of candidates) {
    if (!(k in src)) continue;
    const v = src[k];
    if (v != null) {
      const s = String(v).trim();
      if (s !== '') return s;
    }
  }
  return undefined;
}

/**
 * Smart language-aware picker.
 * Tries (in order):
 *   BaseTxt_{lang} → Base_{lang} → BaseTxt → Base
 * then fallbacks with same pattern for each fallback lang.
 */
export function pickLang<T extends Record<string, unknown>>(
  src: T | undefined,
  base: string,
  lang: Lang,
  fallbacks: Lang[] = ['en', 'de', 'aa', 'ab']
): string | undefined {
  if (!src) return undefined;

  const tryFor = (L: Lang) =>
    pickFirstString(
      src,
      `${base}Txt_${L}` as keyof T,
      `${base}_${L}` as keyof T,
      `${base}Txt` as keyof T,
      base as keyof T
    );

  // current lang
  const v = tryFor(lang);
  if (v) return v;

  // fallbacks (preserving order, skipping duplicate of lang)
  for (const fb of fallbacks) {
    if (fb === lang) continue;
    const f = tryFor(fb);
    if (f) return f;
  }

  return undefined;
}

/** Extract a label from any *Voc-like object into { id, label }. */
export function fromVoc<T extends { NodeId: number | string }>(
  voc: T | undefined | null,
  lang: Lang
): { id: number; label?: string } | undefined {
  if (!voc || typeof voc !== 'object') return undefined;
  const nodeId = voc.NodeId;
  const label =
    pickLang(voc as Record<string, unknown>, 'LabelTxt', lang) ??
    // sometimes plain "Label" is present
    pickFirstString(voc as Record<string, unknown>, 'Label');
  if (typeof nodeId !== 'number' && typeof nodeId !== 'string')
    return undefined;
  return {
    id: typeof nodeId === 'number' ? nodeId : Number(nodeId),
    label: label,
  };
}

/** Normalize Location group (room vocs are often voc or strings). */
export function normalizeCurrentLocationDetail<
  T extends Record<string, unknown>,
>(
  grp: T | undefined | null,
  lang: Lang
): { location: string; room?: unknown; text?: string } | undefined {
  if (!grp) return undefined;
  // Often LocationVoc is a voc-like or a plain string.
  const loc =
    (typeof (grp as any).LocationVoc === 'string'
      ? (grp as any).LocationVoc
      : fromVoc((grp as any).LocationVoc, lang)?.label) ??
    pickLang(grp, 'LocationTxt', lang);

  if (!loc) return undefined;
  return {
    location: loc,
    room:
      (grp as any).LocationRoomVoc ?? (grp as any).LocationRoomTxt ?? undefined,
    text: pickLang(grp, 'LocationTxt', lang),
  };
}

/** Normalize an arbitrary "label ref item" with LinkLabelTxt_* or LabelTxt_* into a plain label. */
function normalizeRefItemLabelish<T extends Record<string, unknown>>(
  item: T | undefined | null,
  lang: Lang
): string | undefined {
  if (!item) return undefined;
  return (
    pickLang(item, 'LinkLabelTxt', lang) ??
    pickLang(item, 'LabelTxt', lang) ??
    pickFirstString(
      item,
      'LinkLabelTxt' as keyof T,
      'LabelTxt' as keyof T,
      'label' as keyof T
    )
  );
}

/** Normalize a generic Ref block. Optionally map items. */
export function toRef<
  T extends { ModuleTxt: string; TotalSizeLnu: number; Items?: unknown[] },
  U = unknown,
>(
  ref: T | undefined | null,
  lang: Lang = 'en',
  itemMapper?: (x: unknown) => U
): Ref<U> | undefined {
  if (!ref) return undefined;
  const items = Array.isArray(ref.Items) ? ref.Items : [];
  return {
    module: ref.ModuleTxt,
    totalSize: ref.TotalSizeLnu,
    items: items.map((it: unknown) =>
      itemMapper ? itemMapper(it) : it
    ) as U[],
  };
}

/** Specialize: normalize Person-like items inside refs. */
export function mapPersonRefItem(item: unknown, lang: Lang) {
  const typedItem = item as Record<string, unknown>;
  return {
    referencedId: typedItem.ReferencedId,
    label: normalizeRefItemLabelish(typedItem, lang),
    year:
      typeof typedItem.ObjDateYearFromTxt === 'string'
        ? typedItem.ObjDateYearFromTxt
        : undefined,
    onView:
      typeof typedItem.ObjOnViewBoo === 'boolean'
        ? typedItem.ObjOnViewBoo
        : undefined,
    date: pickLang(typedItem, 'PerDateTxt', lang),
    sort: typedItem.SortLnu ?? undefined,
  };
}

/** Specialize: Multimedia main image item – preserve thumbnails but keep sizes unsuffixed. */
export function mapMultimediaItem(item: unknown) {
  const typedItem = item as Record<string, unknown>;
  // Keep the zetcom thumbnail structure but ensure Sizes keys are standard.
  const thumbs = Array.isArray(typedItem.Thumbnails)
    ? typedItem.Thumbnails
    : [];
  const normThumbs = thumbs.map((t: any) => ({
    default: !!t?.DefaultBoo,
    __lastModified: t?.__lastModified,
    sizes: {
      extraSmallUri:
        t?.Sizes?.EXTRA_SMALL ??
        t?.Sizes?.ExtraSmallUri ??
        t?.Sizes?.ExtraSmallURL ??
        t?.Sizes?.ExtraSmallUri,
      smallUri:
        t?.Sizes?.SMALL ??
        t?.Sizes?.SmallUri ??
        t?.Sizes?.SmallURL ??
        t?.Sizes?.SmallUri,
      mediumUri:
        t?.Sizes?.MEDIUM ??
        t?.Sizes?.MediumUri ??
        t?.Sizes?.MediumURL ??
        t?.Sizes?.MediumUri,
      largeUri:
        t?.Sizes?.LARGE ??
        t?.Sizes?.LargeUri ??
        t?.Sizes?.LargeURL ??
        t?.Sizes?.LargeUri,
      extraLargeUri:
        t?.Sizes?.EXTRA_LARGE ??
        t?.Sizes?.ExtraLargeUri ??
        t?.Sizes?.ExtraLargeURL ??
        t?.Sizes?.ExtraLargeUri,
    },
  }));

  return {
    referencedId: typedItem.ReferencedId,
    thumbnails: normThumbs,
    photocredit: typedItem.MulPhotocreditTxt,
    usage: !!typedItem.MulUsageBoo,
    internet: typedItem.MulInternetVoc
      ? {
          nodeId: (typedItem.MulInternetVoc as any).NodeId,
          labelTxt_de: (typedItem.MulInternetVoc as any).LabelTxt_de,
          labelTxt_en: (typedItem.MulInternetVoc as any).LabelTxt_en,
        }
      : undefined,
  };
}

export interface Ref<T = unknown> {
  module: string;
  totalSize: number;
  items?: T[];
}

export interface Category {
  id: number;
  label?: string;
}

export interface Systematics {
  id: number;
  label?: string;
}

export interface Ownership {
  provenance: string;
  source?: string | null;
  sort: number;
}

export interface CurrentLocationDetail {
  location: string;
  room?: string;
  text?: string;
}

export interface ContentDescriptionItem {
  type: 'artisticCurrency' | 'keyword' | 'placeGND' | 'person';
  label: string;
  value: string;
  filterKey: string;
}

export type ContentDescription = ContentDescriptionItem[];

export interface Artwork {
  id: number;
  lastModified: string;

  encodedId?: string;
  title?: string;
  titleFurther?: string;
  titleDate?: string;

  date?: string;
  dateSort?: string;
  personSort?: string;

  onView?: boolean;
  briefDescription?: string;
  briefDescriptionSource?: string;
  materialTechnique?: string;
  dimensions?: string;

  inventoryNumber?: string;
  creditline?: string;
  inscription?: string;
  inscriptionsMarks?: string;
  editionNumber?: string | null;
  edition?: string | null;
  objectNumber?: string;
  acquisitionYear?: string;

  literature?: string;

  category?: Category;
  systematics?: Systematics;

  currentLocation?: string;
  currentLocationDetail?: CurrentLocationDetail;
  locationCount?: number;

  recentAcquisition?: boolean;
  multiplePersons?: boolean;

  personList?: string;
  personWorksCount?: string;
  worksCount?: string;
  personMasonry?: string;
  duration?: string;

  provenanceWithoutDate?: string;
  aboutProvenance?: string;
  provenanceCategory?: string | null;
  provenancePlaceholder?: string | null;
  provenancePublic?: boolean;
  provenanceLiterature?: string;
  bernerAmpel?: string;

  otherNumber?: string;

  multimedia?: Ref<ReturnType<typeof mapMultimediaItem>>;
  mainImage?: Ref<ReturnType<typeof mapMultimediaItem>>;
  people?: Ref<ReturnType<typeof mapPersonRefItem>>;
  peopleAdditional?: Ref<ReturnType<typeof mapPersonRefItem>>;
  objectA?: Ref;
  objectB?: Ref;
  objectGroup?: Ref;
  onlineCollection?: Ref;

  objectARefs?: unknown[];
  objectBRefs?: unknown[];

  ownership?: Ownership[];
  ownershipStatus?: { category?: string };
  contentDescription?: ContentDescription;
}

export interface PersonUrl {
  label: string;
  url: string;
}

export interface Person {
  id: number;
  lastModified: string;

  name?: string;
  date?: string;
  birthYear?: number;

  gndLink?: string;
  personSort?: string;

  urls?: PersonUrl[];

  objects?: Ref<ReturnType<typeof mapPersonRefItem>>;
}
