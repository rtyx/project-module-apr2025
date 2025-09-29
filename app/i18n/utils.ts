/**
 * @fileoverview Internationalization utilities for loading and accessing translations.
 *
 * This module provides utilities for loading locale-specific translations and
 * accessing nested translation keys with fallback support. It supports dynamic
 * translation loading and graceful error handling.
 *
 * @example
 * ```typescript
 * import { getTranslations, getNestedTranslation } from './utils';
 *
 * // Load translations for a specific locale
 * const translations = await getTranslations('de');
 *
 * // Access nested translation keys
 * const message = getNestedTranslation(translations, 'homepage.hero.title', 'Default Title');
 * ```
 */
import { Locale } from './settings';

/**
 * Dynamically loads translations for a specific locale.
 *
 * Attempts to load the requested locale, with automatic fallback to the default
 * German locale if the requested locale file fails to load. This ensures the
 * application always has translation data available.
 *
 * @param locale - The locale to load translations for (e.g., 'de', 'en')
 * @returns Promise that resolves to the translation object
 *
 * @example
 * ```typescript
 * // Load German translations
 * const deTranslations = await getTranslations('de');
 *
 * // Load English translations (with fallback to German if file missing)
 * const enTranslations = await getTranslations('en');
 * ```
 */
export async function getTranslations(locale: Locale) {
  try {
    switch (locale) {
      case 'en':
        return (await import('./locales/en.json')).default;
      case 'de':
        return (await import('./locales/de.json')).default;
      default:
        console.error(`Invalid locale: ${locale}, falling back to German`);
        return (await import('./locales/de.json')).default;
    }
  } catch (error) {
    console.error(
      `Failed to load translations for locale: ${locale}, falling back to German`,
      error
    );
    return (await import('./locales/de.json')).default;
  }
}

/**
 * Safely accesses nested translation keys with dot notation.
 *
 * Traverses the translation object using dot-separated keys and returns
 * the found string value or a default value if the key path doesn't exist
 * or doesn't resolve to a string.
 *
 * @param translations - The translations object to search in
 * @param key - Dot-separated key path (e.g., 'homepage.hero.title')
 * @param defaultValue - Value to return if key is not found (default: '')
 * @returns The translation string or default value
 *
 * @example
 * ```typescript
 * const translations = {
 *   homepage: {
 *     hero: {
 *       title: 'Welcome to Museum'
 *     }
 *   }
 * };
 *
 * // Returns: 'Welcome to Museum'
 * const title = getNestedTranslation(translations, 'homepage.hero.title');
 *
 * // Returns: 'Default Title' (key doesn't exist)
 * const subtitle = getNestedTranslation(translations, 'homepage.hero.subtitle', 'Default Title');
 * ```
 */
export function getNestedTranslation(
  translations: any,
  key: string,
  defaultValue: string = ''
): string {
  const keys = key.split('.');
  let value = translations;

  // Traverse the nested object structure
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return defaultValue;
    }
  }

  // Ensure the final value is a string
  return typeof value === 'string' ? value : defaultValue;
}
