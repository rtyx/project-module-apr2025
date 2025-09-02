import { 
  locales, 
  defaultLocale, 
  localeNames, 
  localeFlags, 
  isValidLocale,
  type Locale 
} from '@/app/i18n/settings';

describe('i18n Settings', () => {
  describe('locales configuration', () => {
    it('should define supported locales', () => {
      expect(locales).toEqual(['de', 'en']);
      expect(locales.length).toBe(2);
    });

    it('should have correct default locale', () => {
      expect(defaultLocale).toBe('de');
      expect(locales).toContain(defaultLocale);
    });

    it('should have locale names for all supported locales', () => {
      expect(localeNames).toEqual({
        de: 'Deutsch',
        en: 'English'
      });

      locales.forEach(locale => {
        expect(localeNames[locale]).toBeDefined();
        expect(typeof localeNames[locale]).toBe('string');
        expect(localeNames[locale].length).toBeGreaterThan(0);
      });
    });

    it('should have locale flags for all supported locales', () => {
      expect(localeFlags).toEqual({
        de: '🇨🇭',
        en: '🇬🇧'
      });

      locales.forEach(locale => {
        expect(localeFlags[locale]).toBeDefined();
        expect(typeof localeFlags[locale]).toBe('string');
        expect(localeFlags[locale].length).toBeGreaterThan(0);
      });
    });
  });

  describe('isValidLocale', () => {
    it('should return true for valid locales', () => {
      expect(isValidLocale('de')).toBe(true);
      expect(isValidLocale('en')).toBe(true);
    });

    it('should return false for invalid locales', () => {
      expect(isValidLocale('fr')).toBe(false);
      expect(isValidLocale('es')).toBe(false);
      expect(isValidLocale('zh')).toBe(false);
      expect(isValidLocale('invalid')).toBe(false);
    });

    it('should return false for empty or null values', () => {
      expect(isValidLocale('')).toBe(false);
      expect(isValidLocale(' ')).toBe(false);
      // @ts-expect-error Testing runtime behavior
      expect(isValidLocale(null)).toBe(false);
      // @ts-expect-error Testing runtime behavior
      expect(isValidLocale(undefined)).toBe(false);
    });

    it('should return false for case variations', () => {
      expect(isValidLocale('DE')).toBe(false);
      expect(isValidLocale('EN')).toBe(false);
      expect(isValidLocale('De')).toBe(false);
      expect(isValidLocale('En')).toBe(false);
    });

    it('should be type-safe', () => {
      const testLocale: string = 'de';
      if (isValidLocale(testLocale)) {
        // TypeScript should recognize testLocale as Locale type here
        const validLocale: Locale = testLocale;
        expect(localeNames[validLocale]).toBeDefined();
        expect(localeFlags[validLocale]).toBeDefined();
      }
    });
  });

  describe('configuration consistency', () => {
    it('should have consistent configuration across all data structures', () => {
      const localeNamesKeys = Object.keys(localeNames) as Locale[];
      const localeFlagsKeys = Object.keys(localeFlags) as Locale[];

      // All locales should have names and flags
      expect(localeNamesKeys.sort()).toEqual(locales.slice().sort());
      expect(localeFlagsKeys.sort()).toEqual(locales.slice().sort());

      // No extra keys
      expect(localeNamesKeys.length).toBe(locales.length);
      expect(localeFlagsKeys.length).toBe(locales.length);
    });

    it('should have non-empty values for all configurations', () => {
      locales.forEach(locale => {
        expect(localeNames[locale]).toBeTruthy();
        expect(localeFlags[locale]).toBeTruthy();
        expect(localeNames[locale].trim().length).toBeGreaterThan(0);
        expect(localeFlags[locale].trim().length).toBeGreaterThan(0);
      });
    });

    it('should validate locale format', () => {
      locales.forEach(locale => {
        expect(locale).toMatch(/^[a-z]{2}$/);
      });
    });
  });
});