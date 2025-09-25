/**
 * @fileoverview Internationalization configuration and settings.
 *
 * This module defines the supported locales, locale metadata, and utility functions
 * for the i18n system. It provides type-safe locale handling and configuration
 * for the museum application's multilingual support.
 *
 * @example
 * ```typescript
 * import { locales, defaultLocale, isValidLocale, localeNames } from './settings';
 *
 * // Check if a locale is supported
 * if (isValidLocale('de')) {
 *   console.log('German is supported');
 * }
 *
 * // Get display name for locale
 * const displayName = localeNames['de']; // 'Deutsch'
 * ```
 */

/** Array of supported locale codes */
export const locales = ['de', 'en'] as const;

/** Type representing a supported locale */
export type Locale = (typeof locales)[number];

/** Default locale for the application (English) */
export const defaultLocale: Locale = 'en';

/** Human-readable names for each supported locale */
export const localeNames: Record<Locale, string> = {
  de: 'Deutsch',
  en: 'English',
};

/** Flag emojis representing each locale's region */
export const localeFlags: Record<Locale, string> = {
  de: '🇨🇭', // Swiss flag
  en: '🇬🇧', // British flag
};

/**
 * Type guard to check if a string is a valid locale.
 *
 * @param locale - String to validate as a locale
 * @returns true if the locale is supported, false otherwise
 *
 * @example
 * ```typescript
 * const userLocale = 'de';
 * if (isValidLocale(userLocale)) {
 *   // userLocale is now typed as Locale
 *   console.log(`Valid locale: ${userLocale}`);
 * } else {
 *   console.log('Unsupported locale, falling back to default');
 * }
 * ```
 */
export function isValidLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale);
}
