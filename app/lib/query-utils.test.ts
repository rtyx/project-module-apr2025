import {
  getSearchStrategy,
  isComplexQuery,
  sanitizeQuery,
} from '@/app/lib/query-utils';

describe('query-utils', () => {
  describe('isComplexQuery', () => {
    it('should return false for single word queries', () => {
      expect(isComplexQuery('monet')).toBe(false);
      expect(isComplexQuery('picasso')).toBe(false);
      expect(isComplexQuery('sculpture')).toBe(false);
    });

    it('should return true for multi-word queries', () => {
      expect(isComplexQuery('impressionist paintings')).toBe(true);
      expect(isComplexQuery('landscape art')).toBe(true);
      expect(isComplexQuery('van gogh sunflowers')).toBe(true);
    });

    it('should handle edge cases', () => {
      expect(isComplexQuery('')).toBe(false);
      expect(isComplexQuery('   ')).toBe(false);
      expect(isComplexQuery('  single  ')).toBe(false);
      expect(isComplexQuery('  two words  ')).toBe(true);
    });

    it('should handle multiple spaces between words', () => {
      expect(isComplexQuery('impressionist    paintings')).toBe(true);
      expect(isComplexQuery('van   gogh   sunflowers')).toBe(true);
    });
  });

  describe('sanitizeQuery', () => {
    it('should trim whitespace', () => {
      expect(sanitizeQuery('  monet  ')).toBe('monet');
      expect(sanitizeQuery('  impressionist paintings  ')).toBe(
        'impressionist paintings'
      );
    });

    it('should handle empty strings', () => {
      expect(sanitizeQuery('')).toBe('');
      expect(sanitizeQuery('   ')).toBe('');
    });

    it('should handle undefined/null', () => {
      expect(sanitizeQuery(undefined as any)).toBe('');
      expect(sanitizeQuery(null as any)).toBe('');
    });
  });

  describe('getSearchStrategy', () => {
    it('should return "solr" for simple queries', () => {
      expect(getSearchStrategy('monet')).toBe('solr');
      expect(getSearchStrategy('picasso')).toBe('solr');
      expect(getSearchStrategy('')).toBe('solr');
    });

    it('should return "semantic" for complex queries', () => {
      expect(getSearchStrategy('impressionist paintings')).toBe('semantic');
      expect(getSearchStrategy('landscape art')).toBe('semantic');
      expect(getSearchStrategy('van gogh sunflowers')).toBe('semantic');
    });

    it('should handle edge cases', () => {
      expect(getSearchStrategy('   ')).toBe('solr');
      expect(getSearchStrategy('  single  ')).toBe('solr');
      expect(getSearchStrategy('  two words  ')).toBe('semantic');
    });
  });
});
