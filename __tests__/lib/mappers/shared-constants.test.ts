import {
  LANGUAGE_CODES,
  LANGUAGES,
  createLangField,
  getFallbackLanguage,
  SHARED_MODULE_NAMES,
  SHARED_FIELD_NAMES,
  type Lang,
} from '../../../app/lib/mappers/shared-constants';

describe('Shared Constants', () => {
  describe('LANGUAGE_CODES', () => {
    it('should define German language code', () => {
      expect(LANGUAGE_CODES.GERMAN).toBe('de');
    });

    it('should define English language code', () => {
      expect(LANGUAGE_CODES.ENGLISH).toBe('en');
    });

    it('should have expected structure', () => {
      // Test that the constant structure is preserved
      expect(LANGUAGE_CODES).toHaveProperty('GERMAN');
      expect(LANGUAGE_CODES).toHaveProperty('ENGLISH');
      expect(Object.keys(LANGUAGE_CODES)).toHaveLength(2);
    });

    it('should have consistent values', () => {
      expect(typeof LANGUAGE_CODES.GERMAN).toBe('string');
      expect(typeof LANGUAGE_CODES.ENGLISH).toBe('string');
      expect(LANGUAGE_CODES.GERMAN).toHaveLength(2);
      expect(LANGUAGE_CODES.ENGLISH).toHaveLength(2);
    });
  });

  describe('LANGUAGES', () => {
    it('should contain both language codes', () => {
      expect(LANGUAGES).toContain('de');
      expect(LANGUAGES).toContain('en');
      expect(LANGUAGES).toHaveLength(2);
    });

    it('should be a proper array', () => {
      // Test that the array structure is preserved
      expect(Array.isArray(LANGUAGES)).toBe(true);
      expect(LANGUAGES).toHaveLength(2);
    });

    it('should match LANGUAGE_CODES values', () => {
      expect(LANGUAGES).toContain(LANGUAGE_CODES.GERMAN);
      expect(LANGUAGES).toContain(LANGUAGE_CODES.ENGLISH);
    });

    it('should maintain proper order', () => {
      expect(LANGUAGES[0]).toBe(LANGUAGE_CODES.GERMAN);
      expect(LANGUAGES[1]).toBe(LANGUAGE_CODES.ENGLISH);
    });
  });

  describe('Lang type', () => {
    it('should accept valid language codes', () => {
      const germanLang: Lang = 'de';
      const englishLang: Lang = 'en';

      expect(germanLang).toBe('de');
      expect(englishLang).toBe('en');
    });

    it('should work with LANGUAGE_CODES values', () => {
      const germanLang: Lang = LANGUAGE_CODES.GERMAN;
      const englishLang: Lang = LANGUAGE_CODES.ENGLISH;

      expect(germanLang).toBe('de');
      expect(englishLang).toBe('en');
    });
  });

  describe('createLangField', () => {
    it('should create German language field correctly', () => {
      const result = createLangField('ObjTitleTxt', 'de');
      expect(result).toBe('ObjTitleTxt_de');
    });

    it('should create English language field correctly', () => {
      const result = createLangField('ObjTitleTxt', 'en');
      expect(result).toBe('ObjTitleTxt_en');
    });

    it('should handle empty field names', () => {
      const result = createLangField('', 'de');
      expect(result).toBe('_de');
    });

    it('should handle field names with special characters', () => {
      const result = createLangField('Obj-Title_Txt', 'en');
      expect(result).toBe('Obj-Title_Txt_en');
    });

    it('should handle field names with numbers', () => {
      const result = createLangField('ObjTitle123Txt', 'de');
      expect(result).toBe('ObjTitle123Txt_de');
    });

    it('should work with LANGUAGE_CODES constants', () => {
      const germanResult = createLangField('Test', LANGUAGE_CODES.GERMAN);
      const englishResult = createLangField('Test', LANGUAGE_CODES.ENGLISH);

      expect(germanResult).toBe('Test_de');
      expect(englishResult).toBe('Test_en');
    });

    it('should handle long field names', () => {
      const longFieldName = 'VeryLongFieldNameWithManyCharacters';
      const result = createLangField(longFieldName, 'en');
      expect(result).toBe(`${longFieldName}_en`);
    });

    it('should be consistent across multiple calls', () => {
      const fieldName = 'ObjTitleTxt';
      const result1 = createLangField(fieldName, 'de');
      const result2 = createLangField(fieldName, 'de');
      expect(result1).toBe(result2);
    });
  });

  describe('getFallbackLanguage', () => {
    it('should return English as fallback for German', () => {
      const fallback = getFallbackLanguage('de');
      expect(fallback).toBe('en');
    });

    it('should return German as fallback for English', () => {
      const fallback = getFallbackLanguage('en');
      expect(fallback).toBe('de');
    });

    it('should work with LANGUAGE_CODES constants', () => {
      const germanFallback = getFallbackLanguage(LANGUAGE_CODES.GERMAN);
      const englishFallback = getFallbackLanguage(LANGUAGE_CODES.ENGLISH);

      expect(germanFallback).toBe(LANGUAGE_CODES.ENGLISH);
      expect(englishFallback).toBe(LANGUAGE_CODES.GERMAN);
    });

    it('should be symmetric', () => {
      const originalLang: Lang = 'de';
      const fallbackLang = getFallbackLanguage(originalLang);
      const backToOriginal = getFallbackLanguage(fallbackLang);

      expect(backToOriginal).toBe(originalLang);
    });

    it('should always return valid Lang type', () => {
      const germanFallback = getFallbackLanguage('de');
      const englishFallback = getFallbackLanguage('en');

      expect(LANGUAGES).toContain(germanFallback);
      expect(LANGUAGES).toContain(englishFallback);
    });

    it('should handle multiple consecutive calls', () => {
      let current: Lang = 'de';
      const results = [];

      for (let i = 0; i < 5; i++) {
        current = getFallbackLanguage(current);
        results.push(current);
      }

      // Should alternate between 'en' and 'de'
      expect(results).toEqual(['en', 'de', 'en', 'de', 'en']);
    });
  });

  describe('SHARED_MODULE_NAMES', () => {
    it('should define all expected module names', () => {
      expect(SHARED_MODULE_NAMES.MULTIMEDIA).toBe('Multimedia');
      expect(SHARED_MODULE_NAMES.PERSON).toBe('Person');
      expect(SHARED_MODULE_NAMES.OBJECT).toBe('Object');
      expect(SHARED_MODULE_NAMES.OBJECT_GROUP).toBe('ObjectGroup');
      expect(SHARED_MODULE_NAMES.ONLINE_COLLECTION).toBe('OnlineCollection');
    });

    it('should have expected structure', () => {
      // Test that the constant structure is preserved
      expect(SHARED_MODULE_NAMES).toHaveProperty('MULTIMEDIA');
      expect(Object.keys(SHARED_MODULE_NAMES)).toHaveLength(5);
    });

    it('should have string values', () => {
      Object.values(SHARED_MODULE_NAMES).forEach(value => {
        expect(typeof value).toBe('string');
        expect(value.length).toBeGreaterThan(0);
      });
    });

    it('should have unique values', () => {
      const values = Object.values(SHARED_MODULE_NAMES);
      const uniqueValues = [...new Set(values)];
      expect(uniqueValues).toHaveLength(values.length);
    });

    it('should follow naming conventions', () => {
      Object.values(SHARED_MODULE_NAMES).forEach(value => {
        // Should be PascalCase
        expect(value).toMatch(/^[A-Z][a-zA-Z]*$/);
      });
    });
  });

  describe('SHARED_FIELD_NAMES', () => {
    it('should define core identification fields', () => {
      expect(SHARED_FIELD_NAMES.ID).toBe('Id');
      expect(SHARED_FIELD_NAMES.OBJECT_ID).toBe('_id');
      expect(SHARED_FIELD_NAMES.OBJECT_ID_PATH).toBe('_id.$oid');
      expect(SHARED_FIELD_NAMES.LAST_MODIFIED).toBe('__lastModified');
    });

    it('should define nested structure fields', () => {
      expect(SHARED_FIELD_NAMES.MODULE).toBe('ModuleTxt');
      expect(SHARED_FIELD_NAMES.TOTAL_SIZE).toBe('TotalSizeLnu');
      expect(SHARED_FIELD_NAMES.ITEMS).toBe('Items');
      expect(SHARED_FIELD_NAMES.REFERENCED_ID).toBe('ReferencedId');
      expect(SHARED_FIELD_NAMES.THUMBNAILS).toBe('Thumbnails');
    });

    it('should define thumbnail size fields', () => {
      expect(SHARED_FIELD_NAMES.EXTRA_SMALL_URI).toBe('ExtraSmallUri');
      expect(SHARED_FIELD_NAMES.SMALL_URI).toBe('SmallUri');
      expect(SHARED_FIELD_NAMES.MEDIUM_URI).toBe('MediumUri');
      expect(SHARED_FIELD_NAMES.LARGE_URI).toBe('LargeUri');
      expect(SHARED_FIELD_NAMES.EXTRA_LARGE_URI).toBe('ExtraLargeUri');
    });

    it('should define common fields', () => {
      expect(SHARED_FIELD_NAMES.DEFAULT).toBe('DefaultBoo');
      expect(SHARED_FIELD_NAMES.SIZES).toBe('Sizes');
      expect(SHARED_FIELD_NAMES.LINK_LABEL).toBe('LinkLabelTxt');
      expect(SHARED_FIELD_NAMES.SORT).toBe('SortLnu');
      expect(SHARED_FIELD_NAMES.LABEL).toBe('LabelTxt');
      expect(SHARED_FIELD_NAMES.NODE_ID).toBe('NodeId');
    });

    it('should have expected structure', () => {
      // Test that the constant structure is preserved
      expect(SHARED_FIELD_NAMES).toHaveProperty('ID');
      expect(Object.keys(SHARED_FIELD_NAMES).length).toBeGreaterThan(10);
    });

    it('should have string values', () => {
      Object.values(SHARED_FIELD_NAMES).forEach(value => {
        expect(typeof value).toBe('string');
        expect(value.length).toBeGreaterThan(0);
      });
    });

    it('should have meaningful field names', () => {
      // All field names should follow expected patterns
      Object.entries(SHARED_FIELD_NAMES).forEach(([key, value]) => {
        // Most should be either camelCase or contain underscores for special fields
        expect(value).toMatch(/^[A-Za-z_$][A-Za-z0-9_.$]*$/);
      });
    });

    it('should have consistent naming patterns for similar fields', () => {
      // Boolean fields should end with 'Boo'
      expect(SHARED_FIELD_NAMES.DEFAULT).toMatch(/Boo$/);

      // Text fields should end with 'Txt'
      expect(SHARED_FIELD_NAMES.LINK_LABEL).toMatch(/Txt$/);
      expect(SHARED_FIELD_NAMES.LABEL).toMatch(/Txt$/);

      // Number fields should end with 'Lnu'
      expect(SHARED_FIELD_NAMES.TOTAL_SIZE).toMatch(/Lnu$/);
      expect(SHARED_FIELD_NAMES.SORT).toMatch(/Lnu$/);

      // URI fields should end with 'Uri'
      expect(SHARED_FIELD_NAMES.SMALL_URI).toMatch(/Uri$/);
      expect(SHARED_FIELD_NAMES.MEDIUM_URI).toMatch(/Uri$/);
      expect(SHARED_FIELD_NAMES.LARGE_URI).toMatch(/Uri$/);
    });

    it('should have unique values', () => {
      const values = Object.values(SHARED_FIELD_NAMES);
      const uniqueValues = [...new Set(values)];
      expect(uniqueValues).toHaveLength(values.length);
    });
  });

  describe('integration tests', () => {
    it('should work together for creating localized field names', () => {
      const baseField = 'Title';
      const germanField = createLangField(baseField, LANGUAGE_CODES.GERMAN);
      const englishField = createLangField(baseField, LANGUAGE_CODES.ENGLISH);

      expect(germanField).toBe('Title_de');
      expect(englishField).toBe('Title_en');

      // Should be able to get fallback language
      const germanFallback = getFallbackLanguage(LANGUAGE_CODES.GERMAN);
      const fallbackField = createLangField(baseField, germanFallback);
      expect(fallbackField).toBe(englishField);
    });

    it('should support field mapping patterns', () => {
      const baseFields = ['Title', 'Description', 'Content'];
      const languages: Lang[] = ['de', 'en'];

      baseFields.forEach(field => {
        languages.forEach(lang => {
          const localizedField = createLangField(field, lang);
          expect(localizedField).toBe(`${field}_${lang}`);

          const fallback = getFallbackLanguage(lang);
          const fallbackField = createLangField(field, fallback);
          expect(fallbackField).not.toBe(localizedField);
        });
      });
    });

    it('should maintain type safety across all exports', () => {
      // Test that all exports work with proper typing
      const lang: Lang = LANGUAGE_CODES.GERMAN;
      const field = createLangField(SHARED_FIELD_NAMES.LABEL, lang);
      const fallbackLang = getFallbackLanguage(lang);
      const fallbackField = createLangField(
        SHARED_FIELD_NAMES.LABEL,
        fallbackLang
      );

      expect(field).toBe('LabelTxt_de');
      expect(fallbackField).toBe('LabelTxt_en');
    });
  });

  describe('constants validation', () => {
    it('should have all required constants defined', () => {
      expect(LANGUAGE_CODES).toBeDefined();
      expect(LANGUAGES).toBeDefined();
      expect(SHARED_MODULE_NAMES).toBeDefined();
      expect(SHARED_FIELD_NAMES).toBeDefined();
    });

    it('should export all required functions', () => {
      expect(typeof createLangField).toBe('function');
      expect(typeof getFallbackLanguage).toBe('function');
    });

    it('should maintain backward compatibility', () => {
      // Ensure that changing these would break the API
      expect(LANGUAGE_CODES.GERMAN).toBe('de');
      expect(LANGUAGE_CODES.ENGLISH).toBe('en');
      expect(createLangField('test', 'de')).toBe('test_de');
      expect(getFallbackLanguage('de')).toBe('en');
    });
  });
});
