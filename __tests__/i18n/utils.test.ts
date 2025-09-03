import { getTranslations, getNestedTranslation } from '@/app/i18n/utils';
import type { Locale } from '@/app/i18n/settings';

// Mock the dynamic imports
jest.mock(
  '@/app/i18n/locales/de.json',
  () => ({
    __esModule: true,
    default: {
      common: {
        title: 'KUNSTHAUS Zürich',
        subtitle: 'Digitale Sammlung',
      },
      homepage: {
        title: 'Startseite',
        welcome: 'Willkommen',
        description: 'Entdecken Sie unsere Sammlung',
      },
      nested: {
        deeply: {
          buried: {
            value: 'Tief verschachtelt',
          },
        },
      },
    },
  }),
  { virtual: true }
);

jest.mock(
  '@/app/i18n/locales/en.json',
  () => ({
    __esModule: true,
    default: {
      common: {
        title: 'KUNSTHAUS Zurich',
        subtitle: 'Digital Collection',
      },
      homepage: {
        title: 'Homepage',
        welcome: 'Welcome',
        description: 'Discover our collection',
      },
      nested: {
        deeply: {
          buried: {
            value: 'Deeply nested',
          },
        },
      },
    },
  }),
  { virtual: true }
);

describe('i18n Utils', () => {
  describe('getTranslations', () => {
    it('should load German translations', async () => {
      const translations = await getTranslations('de');

      expect(translations).toBeDefined();
      expect(typeof translations).toBe('object');
      expect(translations).toHaveProperty('artworks');
      expect(translations).toHaveProperty('persons');
    });

    it('should load English translations', async () => {
      const translations = await getTranslations('en');

      expect(translations).toBeDefined();
      expect(typeof translations).toBe('object');
      expect(translations).toHaveProperty('artworks');
      expect(translations).toHaveProperty('persons');
    });

    it('should fallback to German when locale fails to load', async () => {
      // Mock console.error to suppress error logs in test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const translations = await getTranslations('invalid' as Locale);

      expect(translations).toBeDefined();
      expect(typeof translations).toBe('object');
      expect(translations).toHaveProperty('artworks');
      expect(translations).toHaveProperty('persons');

      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });
  });

  describe('getNestedTranslation', () => {
    const mockTranslations = {
      common: {
        title: 'Test Title',
        subtitle: 'Test Subtitle',
      },
      homepage: {
        title: 'Homepage Title',
        welcome: 'Welcome Message',
      },
      deeply: {
        nested: {
          object: {
            value: 'Deep Value',
          },
        },
      },
      emptyString: '',
      nullValue: null,
      undefinedValue: undefined,
      numberValue: 42,
      booleanValue: true,
    };

    it('should retrieve simple nested values', () => {
      expect(getNestedTranslation(mockTranslations, 'common.title')).toBe(
        'Test Title'
      );
      expect(getNestedTranslation(mockTranslations, 'common.subtitle')).toBe(
        'Test Subtitle'
      );
      expect(getNestedTranslation(mockTranslations, 'homepage.title')).toBe(
        'Homepage Title'
      );
      expect(getNestedTranslation(mockTranslations, 'homepage.welcome')).toBe(
        'Welcome Message'
      );
    });

    it('should retrieve deeply nested values', () => {
      expect(
        getNestedTranslation(mockTranslations, 'deeply.nested.object.value')
      ).toBe('Deep Value');
    });

    it('should return default value for non-existent keys', () => {
      expect(getNestedTranslation(mockTranslations, 'nonexistent.key')).toBe(
        ''
      );
      expect(
        getNestedTranslation(
          mockTranslations,
          'nonexistent.key',
          'Custom Default'
        )
      ).toBe('Custom Default');
      expect(getNestedTranslation(mockTranslations, 'common.nonexistent')).toBe(
        ''
      );
      expect(
        getNestedTranslation(mockTranslations, 'deeply.nonexistent.key')
      ).toBe('');
    });

    it('should handle empty default value', () => {
      expect(getNestedTranslation(mockTranslations, 'missing.key', '')).toBe(
        ''
      );
      expect(getNestedTranslation(mockTranslations, 'missing.key')).toBe('');
    });

    it('should handle custom default values', () => {
      expect(
        getNestedTranslation(mockTranslations, 'missing.key', 'Fallback')
      ).toBe('Fallback');
      expect(
        getNestedTranslation(mockTranslations, 'missing.key', 'Another default')
      ).toBe('Another default');
    });

    it('should return default value for non-string values', () => {
      expect(
        getNestedTranslation(mockTranslations, 'numberValue', 'Default')
      ).toBe('Default');
      expect(
        getNestedTranslation(mockTranslations, 'booleanValue', 'Default')
      ).toBe('Default');
      expect(
        getNestedTranslation(mockTranslations, 'nullValue', 'Default')
      ).toBe('Default');
      expect(
        getNestedTranslation(mockTranslations, 'undefinedValue', 'Default')
      ).toBe('Default');
    });

    it('should handle empty string values', () => {
      expect(getNestedTranslation(mockTranslations, 'emptyString')).toBe('');
      expect(
        getNestedTranslation(mockTranslations, 'emptyString', 'Default')
      ).toBe('');
    });

    it('should handle single key (no dots)', () => {
      const simpleTranslations = {
        title: 'Simple Title',
        description: 'Simple Description',
      };

      expect(getNestedTranslation(simpleTranslations, 'title')).toBe(
        'Simple Title'
      );
      expect(getNestedTranslation(simpleTranslations, 'description')).toBe(
        'Simple Description'
      );
      expect(getNestedTranslation(simpleTranslations, 'missing')).toBe('');
    });

    it('should handle null/undefined translations object', () => {
      expect(getNestedTranslation(null, 'any.key', 'Default')).toBe('Default');
      expect(getNestedTranslation(undefined, 'any.key', 'Default')).toBe(
        'Default'
      );
      expect(getNestedTranslation({}, 'any.key', 'Default')).toBe('Default');
    });

    it('should handle complex key paths', () => {
      expect(
        getNestedTranslation(mockTranslations, 'deeply.nested.object.value')
      ).toBe('Deep Value');
      expect(
        getNestedTranslation(
          mockTranslations,
          'deeply.nested.object.missing',
          'Not found'
        )
      ).toBe('Not found');
      expect(
        getNestedTranslation(
          mockTranslations,
          'deeply.missing.object.value',
          'Not found'
        )
      ).toBe('Not found');
    });

    it('should be case-sensitive', () => {
      expect(
        getNestedTranslation(mockTranslations, 'Common.title', 'Not found')
      ).toBe('Not found');
      expect(
        getNestedTranslation(mockTranslations, 'common.Title', 'Not found')
      ).toBe('Not found');
      expect(
        getNestedTranslation(mockTranslations, 'COMMON.TITLE', 'Not found')
      ).toBe('Not found');
    });
  });
});
