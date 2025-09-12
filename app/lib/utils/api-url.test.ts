import {
  type ApiPath,
  buildApiUrl,
  buildApiUrlWithParams,
  getSafeLocale,
  isSupportedLocale,
  localizeApiPath,
  type SupportedLocale,
} from '@/app/lib/utils/api-url';

describe('API URL Utilities', () => {
  describe('buildApiUrl', () => {
    it('should build API URL with default locale', () => {
      expect(buildApiUrl('artworks')).toBe('/api/de/artworks');
    });

    it('should build API URL with specified locale', () => {
      expect(buildApiUrl('artworks', 'en')).toBe('/api/en/artworks');
    });

    it('should handle paths with leading slash', () => {
      expect(buildApiUrl('/artworks', 'en')).toBe('/api/en/artworks');
    });

    it('should handle paths that already include the locale', () => {
      expect(buildApiUrl('api/de/artworks', 'de')).toBe('/api/de/artworks');
    });

    it('should handle API paths without locale', () => {
      expect(buildApiUrl('api/artworks', 'en')).toBe('/api/en/artworks');
    });

    it('should handle nested paths', () => {
      expect(buildApiUrl('artworks/123', 'de')).toBe('/api/de/artworks/123');
    });

    it('should handle complex paths', () => {
      expect(buildApiUrl('rag/answer/artwork/123', 'en')).toBe(
        '/api/en/rag/answer/artwork/123'
      );
    });

    it('should handle persons paths', () => {
      expect(buildApiUrl('persons', 'de')).toBe('/api/de/persons');
      expect(buildApiUrl('persons/456', 'en')).toBe('/api/en/persons/456');
    });

    it('should handle count endpoints', () => {
      expect(buildApiUrl('artworks/count', 'de')).toBe(
        '/api/de/artworks/count'
      );
    });

    it('should handle RAG endpoints', () => {
      expect(buildApiUrl('rag/query', 'en')).toBe('/api/en/rag/query');
      expect(buildApiUrl('rag/answer', 'de')).toBe('/api/de/rag/answer');
    });
  });

  describe('localizeApiPath', () => {
    it('should localize API path with default locale', () => {
      expect(localizeApiPath('artworks')).toBe('/api/de/artworks');
    });

    it('should localize API path with specified locale', () => {
      expect(localizeApiPath('artworks', 'en')).toBe('/api/en/artworks');
    });

    it('should handle paths with leading slash', () => {
      expect(localizeApiPath('/artworks', 'en')).toBe('/api/en/artworks');
    });

    it('should return already localized paths as is', () => {
      expect(localizeApiPath('api/de/artworks', 'de')).toBe('/api/de/artworks');
    });

    it('should handle API paths without locale prefix', () => {
      expect(localizeApiPath('api/artworks', 'en')).toBe('/api/artworks');
    });

    it('should handle relative paths', () => {
      expect(localizeApiPath('persons/123', 'de')).toBe('/api/de/persons/123');
    });
  });

  describe('buildApiUrlWithParams', () => {
    it('should build URL without parameters', () => {
      expect(buildApiUrlWithParams('artworks', {}, 'de')).toBe(
        '/api/de/artworks'
      );
    });

    it('should build URL with single parameter', () => {
      const result = buildApiUrlWithParams('artworks', { page: 1 }, 'en');
      expect(result).toBe('/api/en/artworks?page=1');
    });

    it('should build URL with multiple parameters', () => {
      const params = { page: 1, pageSize: 20, q: 'search term' };
      const result = buildApiUrlWithParams('artworks', params, 'de');
      expect(result).toBe('/api/de/artworks?page=1&pageSize=20&q=search+term');
    });

    it('should handle boolean parameters', () => {
      const params = { withImages: true, onView: false };
      const result = buildApiUrlWithParams('artworks', params, 'en');
      expect(result).toBe('/api/en/artworks?withImages=true&onView=false');
    });

    it('should filter out undefined and null parameters', () => {
      const params = {
        page: 1,
        pageSize: undefined,
        q: null as any,
        withImages: true,
      };
      const result = buildApiUrlWithParams('artworks', params, 'de');
      expect(result).toBe('/api/de/artworks?page=1&withImages=true');
    });

    it('should handle number parameters', () => {
      const params = { from: 1900, to: 2000 };
      const result = buildApiUrlWithParams('artworks', params, 'en');
      expect(result).toBe('/api/en/artworks?from=1900&to=2000');
    });

    it('should handle special characters in parameters', () => {
      const params = { q: 'artist & title' };
      const result = buildApiUrlWithParams('artworks', params, 'de');
      expect(result).toBe('/api/de/artworks?q=artist+%26+title');
    });

    it('should handle empty string parameters', () => {
      const params = { q: '', page: 1 };
      const result = buildApiUrlWithParams('artworks', params, 'en');
      expect(result).toBe('/api/en/artworks?q=&page=1');
    });

    it('should handle zero as valid parameter', () => {
      const params = { page: 0, from: 0 };
      const result = buildApiUrlWithParams('artworks', params, 'de');
      expect(result).toBe('/api/de/artworks?page=0&from=0');
    });
  });

  describe('isSupportedLocale', () => {
    it('should return true for supported locales', () => {
      expect(isSupportedLocale('de')).toBe(true);
      expect(isSupportedLocale('en')).toBe(true);
    });

    it('should return false for unsupported locales', () => {
      expect(isSupportedLocale('fr')).toBe(false);
      expect(isSupportedLocale('es')).toBe(false);
      expect(isSupportedLocale('it')).toBe(false);
    });

    it('should return false for invalid inputs', () => {
      expect(isSupportedLocale('')).toBe(false);
      expect(isSupportedLocale('DE')).toBe(false); // Case sensitive
      expect(isSupportedLocale('EN')).toBe(false);
    });

    it('should return false for non-string inputs', () => {
      expect(isSupportedLocale(null as any)).toBe(false);
      expect(isSupportedLocale(undefined as any)).toBe(false);
      expect(isSupportedLocale(123 as any)).toBe(false);
    });
  });

  describe('getSafeLocale', () => {
    it('should return supported locale as is', () => {
      expect(getSafeLocale('de')).toBe('de');
      expect(getSafeLocale('en')).toBe('en');
    });

    it('should return default locale for unsupported locale', () => {
      expect(getSafeLocale('fr')).toBe('de');
      expect(getSafeLocale('es')).toBe('de');
    });

    it('should return default locale for undefined', () => {
      expect(getSafeLocale(undefined)).toBe('de');
    });

    it('should return default locale for empty string', () => {
      expect(getSafeLocale('')).toBe('de');
    });

    it('should return default locale for invalid inputs', () => {
      expect(getSafeLocale('DE')).toBe('de'); // Case sensitive
      expect(getSafeLocale(null as any)).toBe('de');
    });
  });

  describe('Type safety', () => {
    it('should work with typed API paths', () => {
      const artworksPath: ApiPath = 'artworks';
      const personsPath: ApiPath = 'persons';
      const ragPath: ApiPath = 'rag/query';

      expect(buildApiUrl(artworksPath, 'de')).toBe('/api/de/artworks');
      expect(buildApiUrl(personsPath, 'en')).toBe('/api/en/persons');
      expect(buildApiUrl(ragPath, 'de')).toBe('/api/de/rag/query');
    });

    it('should work with typed locales', () => {
      const locale: SupportedLocale = 'en';
      expect(buildApiUrl('artworks', locale)).toBe('/api/en/artworks');
    });
  });

  describe('Edge cases', () => {
    it('should handle multiple slashes', () => {
      expect(buildApiUrl('//artworks', 'de')).toBe('/api/de//artworks');
    });

    it('should handle empty path', () => {
      expect(buildApiUrl('', 'en')).toBe('/api/en/');
    });

    it('should handle path with only slash', () => {
      expect(buildApiUrl('/', 'de')).toBe('/api/de/');
    });

    it('should preserve query parameters in existing URL', () => {
      // Note: buildApiUrl doesn't handle query params, that's what buildApiUrlWithParams is for
      expect(buildApiUrl('artworks?existing=param', 'en')).toBe(
        '/api/en/artworks?existing=param'
      );
    });
  });
});
