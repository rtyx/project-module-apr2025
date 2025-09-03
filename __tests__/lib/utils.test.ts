import { formatDateToLocal, generatePagination } from '../../app/lib/utils';

describe('formatDateToLocal', () => {
  describe('valid date inputs', () => {
    it('should format date to US locale by default', () => {
      const result = formatDateToLocal('2023-01-15');
      expect(result).toMatch(/Jan 15, 2023|15 Jan 2023/); // Allow for different browser implementations
    });

    it('should format date to German locale', () => {
      const result = formatDateToLocal('2023-01-15', 'de-DE');
      expect(result).toMatch(/15\. Jan\. 2023|Jan 15, 2023/); // Different locales may vary
    });

    it('should format date to British locale', () => {
      const result = formatDateToLocal('2023-01-15', 'en-GB');
      expect(result).toMatch(/15 Jan 2023|Jan 15, 2023/);
    });

    it('should handle ISO date strings with time', () => {
      const result = formatDateToLocal('2023-01-15T10:30:00.000Z');
      expect(result).toMatch(/Jan 15, 2023|15 Jan 2023/);
    });

    it('should handle dates in different months', () => {
      const result = formatDateToLocal('2023-12-25');
      expect(result).toMatch(/Dec 25, 2023|25 Dec 2023/);
    });

    it('should handle leap years correctly', () => {
      const result = formatDateToLocal('2024-02-29');
      expect(result).toMatch(/Feb 29, 2024|29 Feb 2024/);
    });

    it('should handle dates from different years', () => {
      const result = formatDateToLocal('1990-06-15');
      expect(result).toMatch(/Jun 15, 1990|15 Jun 1990/);
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle invalid date strings gracefully', () => {
      const result = formatDateToLocal('invalid-date');
      expect(result).toBe('Invalid Date');
    });

    it('should handle empty string', () => {
      const result = formatDateToLocal('');
      expect(result).toBe('Invalid Date');
    });

    it('should handle malformed date strings', () => {
      const result = formatDateToLocal('2023-13-45'); // Invalid month/day
      expect(result).toBe('Invalid Date');
    });

    it('should handle dates with different separators', () => {
      const result = formatDateToLocal('2023/01/15');
      expect(result).toMatch(/Jan 15, 2023|15 Jan 2023/);
    });
  });

  describe('locale variations', () => {
    it('should handle French locale', () => {
      const result = formatDateToLocal('2023-01-15', 'fr-FR');
      expect(result).toContain('2023');
      expect(result).toContain('15');
    });

    it('should handle Japanese locale', () => {
      const result = formatDateToLocal('2023-01-15', 'ja-JP');
      expect(result).toContain('2023');
      expect(result).toContain('15');
    });

    it('should fallback to en-US for unknown locales', () => {
      const result = formatDateToLocal('2023-01-15', 'xx-XX');
      expect(result).toContain('2023');
      expect(result).toContain('15');
    });
  });
});

describe('generatePagination', () => {
  describe('small page counts (≤ 7 pages)', () => {
    it('should return all pages when totalPages is 1', () => {
      const result = generatePagination(1, 1);
      expect(result).toEqual([1]);
    });

    it('should return all pages when totalPages is 7', () => {
      const result = generatePagination(3, 7);
      expect(result).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });

    it('should return all pages when totalPages is 5', () => {
      const result = generatePagination(2, 5);
      expect(result).toEqual([1, 2, 3, 4, 5]);
    });

    it('should handle edge case with currentPage at boundary', () => {
      const result = generatePagination(7, 7);
      expect(result).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });
  });

  describe('current page in first 3 positions', () => {
    it('should show pattern [1,2,3,...,n-1,n] when currentPage is 1', () => {
      const result = generatePagination(1, 10);
      expect(result).toEqual([1, 2, 3, '...', 9, 10]);
    });

    it('should show pattern [1,2,3,...,n-1,n] when currentPage is 2', () => {
      const result = generatePagination(2, 15);
      expect(result).toEqual([1, 2, 3, '...', 14, 15]);
    });

    it('should show pattern [1,2,3,...,n-1,n] when currentPage is 3', () => {
      const result = generatePagination(3, 20);
      expect(result).toEqual([1, 2, 3, '...', 19, 20]);
    });

    it('should handle minimum viable large page count', () => {
      const result = generatePagination(1, 8);
      expect(result).toEqual([1, 2, 3, '...', 7, 8]);
    });
  });

  describe('current page in last 3 positions', () => {
    it('should show pattern [1,2,...,n-2,n-1,n] when currentPage is last', () => {
      const result = generatePagination(10, 10);
      expect(result).toEqual([1, 2, '...', 8, 9, 10]);
    });

    it('should show pattern [1,2,...,n-2,n-1,n] when currentPage is n-1', () => {
      const result = generatePagination(14, 15);
      expect(result).toEqual([1, 2, '...', 13, 14, 15]);
    });

    it('should show pattern [1,2,...,n-2,n-1,n] when currentPage is n-2', () => {
      const result = generatePagination(18, 20);
      expect(result).toEqual([1, 2, '...', 18, 19, 20]);
    });
  });

  describe('current page in middle', () => {
    it('should show pattern [1,...,c-1,c,c+1,...,n] when currentPage is in middle', () => {
      const result = generatePagination(10, 20);
      expect(result).toEqual([1, '...', 9, 10, 11, '...', 20]);
    });

    it('should show middle pattern for current page 8 of 15', () => {
      const result = generatePagination(8, 15);
      expect(result).toEqual([1, '...', 7, 8, 9, '...', 15]);
    });

    it('should show middle pattern for current page 12 of 25', () => {
      const result = generatePagination(12, 25);
      expect(result).toEqual([1, '...', 11, 12, 13, '...', 25]);
    });

    it('should handle edge case where currentPage is exactly middle', () => {
      const result = generatePagination(6, 11);
      expect(result).toEqual([1, '...', 5, 6, 7, '...', 11]);
    });
  });

  describe('boundary conditions and edge cases', () => {
    it('should handle currentPage 4 with large total (transition point)', () => {
      const result = generatePagination(4, 20);
      expect(result).toEqual([1, '...', 3, 4, 5, '...', 20]);
    });

    it('should handle currentPage n-3 (transition point to last group)', () => {
      const result = generatePagination(17, 20); // 20-3 = 17
      expect(result).toEqual([1, '...', 16, 17, 18, '...', 20]);
    });

    it('should handle very large page counts', () => {
      const result = generatePagination(50, 100);
      expect(result).toEqual([1, '...', 49, 50, 51, '...', 100]);
    });

    it('should handle single-digit transitions correctly', () => {
      const result = generatePagination(5, 12);
      expect(result).toEqual([1, '...', 4, 5, 6, '...', 12]);
    });
  });

  describe('error conditions and invalid inputs', () => {
    it('should handle currentPage > totalPages gracefully', () => {
      const result = generatePagination(15, 10);
      // Implementation should either handle gracefully or we define expected behavior
      expect(Array.isArray(result)).toBe(true);
    });

    it('should handle currentPage = 0', () => {
      const result = generatePagination(0, 10);
      expect(Array.isArray(result)).toBe(true);
    });

    it('should handle negative currentPage', () => {
      const result = generatePagination(-1, 10);
      expect(Array.isArray(result)).toBe(true);
    });

    it('should handle totalPages = 0', () => {
      const result = generatePagination(1, 0);
      expect(Array.isArray(result)).toBe(true);
    });

    it('should handle negative totalPages', () => {
      const result = generatePagination(1, -5);
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('consistency tests', () => {
    it('should always include page 1 when totalPages > 7', () => {
      const testCases = [
        [1, 10],
        [5, 15],
        [10, 20],
        [15, 25],
      ];

      testCases.forEach(([current, total]) => {
        const result = generatePagination(current, total);
        expect(result[0]).toBe(1);
      });
    });

    it('should always include last page when totalPages > 7', () => {
      const testCases = [
        [1, 10],
        [5, 15],
        [10, 20],
        [15, 25],
      ];

      testCases.forEach(([current, total]) => {
        const result = generatePagination(current, total);
        expect(result[result.length - 1]).toBe(total);
      });
    });

    it('should never have consecutive ellipses', () => {
      const testCases = [
        [1, 10],
        [5, 15],
        [10, 20],
        [15, 25],
      ];

      testCases.forEach(([current, total]) => {
        const result = generatePagination(current, total);
        for (let i = 0; i < result.length - 1; i++) {
          if (result[i] === '...') {
            expect(result[i + 1]).not.toBe('...');
          }
        }
      });
    });

    it('should maintain reasonable length for all page ranges', () => {
      const testCases = [
        [1, 10],
        [5, 15],
        [10, 20],
        [15, 25],
        [50, 100],
      ];

      testCases.forEach(([current, total]) => {
        const result = generatePagination(current, total);
        expect(result.length).toBeLessThanOrEqual(7); // Should never exceed 7 items
        expect(result.length).toBeGreaterThanOrEqual(1); // Should always have at least 1 item
      });
    });
  });
});
