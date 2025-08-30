/**
 * Utility function to build localized API URLs
 * Since the API routes are now under app/api/[lang]/, we need to include the locale
 */

export function buildApiUrl(path: string, locale: string = 'de'): string {
  // Remove leading slash if present
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  
  // If the path already includes the locale, return as is
  if (cleanPath.startsWith(`api/${locale}/`)) {
    return `/${cleanPath}`;
  }
  
  // If it's already an API path without locale, add the locale
  if (cleanPath.startsWith('api/')) {
    return `/${cleanPath}`;
  }
  
  // Build the localized API URL
  return `/api/${locale}/${cleanPath}`;
}

/**
 * Alternative function that takes a full API path and localizes it
 */
export function localizeApiPath(apiPath: string, locale: string = 'de'): string {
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
