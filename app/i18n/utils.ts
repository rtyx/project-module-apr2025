import { Locale } from './settings';

export async function getTranslations(locale: Locale) {
  try {
    const translations = await import(`./locales/${locale}.json`);
    return translations.default;
  } catch (error) {
    console.error(`Failed to load translations for locale: ${locale}`, error);
    // Fallback to default locale
    const fallback = await import('./locales/de.json');
    return fallback.default;
  }
}

export function getNestedTranslation(
  translations: any,
  key: string,
  defaultValue: string = ''
): string {
  const keys = key.split('.');
  let value = translations;
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return defaultValue;
    }
  }
  
  return typeof value === 'string' ? value : defaultValue;
}
