import { RawObjectRefItem, RawRef, ThumbSizes, Thumbnail } from './types';

export type Lang = 'en' | 'de' | (string & {});

/* =============== Utility template types =============== */

// Value at key if present, else never
type ValueAt<T, K extends PropertyKey> = K extends keyof T ? T[K] : never;
// Extract only string-ish
type Stringy<T> = Extract<T, string>;

// Candidate language keys for a "base"
type LangKey<Base extends string, L extends string> =
  | `${Base}Txt_${L}`
  | `${Base}_${L}`
  | `${Base}Txt`
  | Base;

/** Try candidate keys, return the first non-empty string (type-safe). */
function pickFirstString<T extends Record<string, any>, K extends keyof T>(
  src: T | undefined,
  ...candidates: readonly K[]
): Stringy<T[K]> | undefined {
  if (!src) return undefined;
  for (const k of candidates) {
    const v = src[k];
    if (v != null) {
      const s = String(v).trim();
      if (s) return s as Stringy<T[K]>;
    }
  }
  return undefined;
}

/** Language-aware picker: BaseTxt_{lang} → Base_{lang} → BaseTxt → Base, then fallbacks. */
function pickLang<
  T extends Record<string, any>,
  Base extends string,
  L extends string,
>(
  src: T | undefined,
  base: Base,
  lang: L,
  fallbacks: readonly L[] = ['en', 'de'] as const
): Stringy<ValueAt<T, LangKey<Base, L>>> | undefined {
  if (!src) return undefined;
  const tryFor = (L0: L) =>
    pickFirstString(
      src,
      `${base}Txt_${L0}` as keyof T,
      `${base}_${L0}` as keyof T,
      `${base}Txt` as keyof T,
      base as keyof T
    );
  return (
    tryFor(lang) ??
    fallbacks
      .filter(f => f !== lang)
      .map(tryFor)
      .find(Boolean)
  );
}

/** Tiny helper: strip HTML tags (for addresses / GND link text). */
function stripHtml(input?: string): string | undefined {
  if (!input) return undefined;
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Extract first href from an HTML anchor if present. */
function extractHref(input?: string): string | undefined {
  if (!input) return undefined;
  const m = input.match(/href\s*=\s*["']([^"']+)["']/i);
  return m?.[1];
}

export interface NormalizedSizes {
  extraSmallUri?: string;
  smallUri?: string;
  mediumUri?: string;
  largeUri?: string;
  extraLargeUri?: string;
}

export interface Thumbnail {
  defaultBoo: boolean;
  __lastModified?: string;
  sizes: NormalizedSizes;
}

export interface PersonObjectRefItem {
  id?: number;
  label?: string;
  onView?: boolean;
  yearFrom?: string;
  thumbnails: Thumbnail[];
}

export interface Ref<TItem> {
  module: string;
  totalSize: number;
  items?: TItem[];
}

export interface PersonExpanded {
  id: number;
  lastModified: string;

  name?: string;
  date?: string; // "1881 Malaga – 1973 Mougins"
  birthYear?: number;

  gnd: {
    html?: string; // original HTML
    href?: string; // extracted URL (http…)
    text?: string; // stripped anchor text
  };

  personSort?: string;

  addresses: {
    html?: string; // keep as-is if you want to render links
    text?: string; // plain text version
  }[];

  objects?: Ref<PersonObjectRefItem>;
}

/* =============== Normalizers =============== */

function normalizeSizes(s?: ThumbSizes): NormalizedSizes {
  if (!s) return {};
  // prefer standard keys, fall back to uppercase variants if present
  const get = (a?: string, b?: string) => a ?? b;
  return {
    extraSmallUri: s.ExtraSmallUri,
    smallUri: s.SmallUri,
    mediumUri: s.MediumUri,
    largeUri: s.LargeUri,
    extraLargeUri: s.ExtraLargeUri,
  };
}

function normalizeThumbnail(t?: Thumbnail): Thumbnail {
  return {
    defaultBoo: !!t?.DefaultBoo,
    __lastModified: t?.__lastModified,
    sizes: normalizeSizes(t?.Sizes),
  };
}

function mapObjectRefItem<L extends Lang>(
  x: RawObjectRefItem,
  lang: L
): PersonObjectRefItem {
  const label =
    pickLang(x as any, 'LinkLabelTxt', lang) ?? x.LinkLabelTxt ?? undefined;
  const thumbs = Array.isArray(x.Thumbnails)
    ? x.Thumbnails.map(normalizeThumbnail)
    : [];
  return {
    id: x.ReferencedId,
    label,
    onView: !!x.ObjOnViewBoo,
    yearFrom: x.ObjDateYearFromTxt,
    thumbnails: thumbs,
  };
}

function toRef<TItem, TOut = TItem>(
  ref: RawRef<TItem> | undefined,
  mapItem?: (x: TItem) => TOut
): Ref<TOut> | undefined {
  if (!ref) return undefined;
  const items = Array.isArray(ref.Items) ? ref.Items : [];
  return {
    module: ref.ModuleTxt,
    totalSize: ref.TotalSizeLnu,
    items: mapItem ? items.map(mapItem) : (items as unknown as TOut[]),
  };
}

/* =============== Main transform =============== */

export function toPersonExpanded(raw: any, lang: Lang = 'en'): PersonExpanded {
  const name = pickLang(raw as any, 'PerPersonTxt', lang);
  const date = pickLang(raw as any, 'PerDateTxt', lang);

  // GND link: keep original html; extract href + text
  const gndHtml = raw.PerGNDLinkTxt?.trim();
  const gndHref = extractHref(gndHtml);
  const gndText = stripHtml(gndHtml);

  // Addresses (PerURLGrp: array of { ObjAddressTxt_* })
  const addresses = (raw.PerURLGrp ?? []).map(a => {
    const html =
      pickLang(a as any, 'ObjAddressTxt', lang) ?? a.ObjAddressTxt ?? undefined;
    return { html, text: stripHtml(html) };
  });

  // Person objects (ref)
  const objects = toRef<RawObjectRefItem, PersonObjectRefItem>(
    raw.PerObjectRef,
    x => mapObjectRefItem(x, lang)
  );

  // Normalize birth year
  const birthYear =
    typeof raw.PerBirthYearTxt === 'number'
      ? raw.PerBirthYearTxt
      : Number(raw.PerBirthYearTxt ?? NaN) || undefined;

  return {
    id: raw.Id,
    lastModified: raw.__lastModified,

    name,
    date,
    birthYear,

    gnd: {
      html: gndHtml,
      href: gndHref,
      text: gndText,
    },

    personSort: raw.PerPersonSortTxt,

    addresses,

    objects,
  };
}
