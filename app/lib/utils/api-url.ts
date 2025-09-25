/**
 * Utility function to build localized API URLs
 * Since the API routes are now under app/api/[lang]/, we need to include the locale
 */

// Supported locales type
export type SupportedLocale = 'de' | 'en';

// API path type for better intellisense
export type ApiPath =
  | `artworks/${string}`
  | 'artworks'
  | 'artworks/count'
  | 'persons'
  | `persons/${string}`
  | 'movements'
  | 'rag/query'
  | 'rag/answer'
  | `rag/answer/artwork/${string}`
  | `rag/answer/person/${string}`
  | string; // fallback for dynamic paths

export function buildApiUrl(path: ApiPath, locale: SupportedLocale = 'en'): string {
  // Remove leading slash if present
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;

  // If the path already includes the locale, return as is
  if (cleanPath.startsWith(`api/${locale}/`)) {
    return `/${cleanPath}`;
  }

  // If it's an API path without locale, add the locale
  if (cleanPath.startsWith('api/')) {
    return `/api/${locale}/${cleanPath.slice(4)}`; // Remove 'api/' prefix and add localized version
  }

  // Build the localized API URL
  return `/api/${locale}/${cleanPath}`;
}

/**
 * Alternative function that takes a full API path and localizes it
 */
export function localizeApiPath(apiPath: string, locale: SupportedLocale = 'en'): string {
  // Remove leading slash if present
  const cleanPath = apiPath.startsWith('/') ? apiPath.slice(1) : apiPath;

  // If it's already a localized path, return as is
  if (cleanPath.startsWith(`api/${locale}/`)) {
    return `/${cleanPath}`;
  }

  // If it's just an API path without locale, add the locale
  if (cleanPath.startsWith('api/')) {
    return `/${cleanPath}`;
  }

  // Otherwise, assume it's a relative path and add the api prefix and locale
  return `/api/${locale}/${cleanPath}`;
}

/**
 * Type-safe API URL builder with query parameters
 */
export function buildApiUrlWithParams(
  path: ApiPath,
  params: Record<string, string | number | boolean | undefined>,
  locale: SupportedLocale = 'en'
): string {
  const baseUrl = buildApiUrl(path, locale);
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
}

/**
 * Validate if a locale is supported
 */
export function isSupportedLocale(locale: string): locale is SupportedLocale {
  return locale === 'de' || locale === 'en';
}

/**
 * Get the default locale if provided locale is not supported
 */
export function getSafeLocale(locale?: string): SupportedLocale {
  return locale && isSupportedLocale(locale) ? locale : 'en';
}

/**
 * Build absolute API URL for server-side rendering
 * Uses NEXTAUTH_URL as the base URL for server-side requests
 * Falls back to relative URL for client-side requests
 */
export function buildAbsoluteApiUrl(path: ApiPath, locale: SupportedLocale = 'en'): string {
  const relativeUrl = buildApiUrl(path, locale);

  // In server-side environment, use NEXTAUTH_URL if available
  if (typeof window === 'undefined' && process.env.NEXTAUTH_URL) {
    return `${process.env.NEXTAUTH_URL}${relativeUrl}`;
  }

  // In client-side environment or when NEXTAUTH_URL is not available, use relative URL
  return relativeUrl;
}
