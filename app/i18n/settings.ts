export const locales = ['de', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'de';

export const localeNames: Record<Locale, string> = {
  de: 'Deutsch',
  en: 'English',
};

export const localeFlags: Record<Locale, string> = {
  de: '🇨🇭',
  en: '🇬🇧',
};

export function isValidLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale);
}
