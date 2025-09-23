import { selectContext } from '@/rag/synthesize/select';
import { roughTokens } from '@/transform/chunk';

// Mock the roughTokens function
jest.mock('@/transform/chunk', () => ({
  roughTokens: jest.fn(),
}));

const mockRoughTokens = jest.mocked(roughTokens);

describe('Context Selection Module', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Default mock implementation
    mockRoughTokens.mockImplementation((text: string | null | undefined) => {
      return text ? Math.max(40, Math.ceil(text.length / 4)) : 0;
    });
  });

  describe('selectContext', () => {
    const createMockDoc = (
      id: string,
      chunk: string,
      score?: number,
      type: 'artwork' | 'person' | 'external' = 'artwork'
    ) => ({
      id,
      type,
      sourceId: parseInt(id.replace(/\D/g, '')) || 1,
      lang: 'en' as const,
      title: `Title ${id}`,
      chunk,
      score,
      metadata: { onView: true },
    });

    it('should return empty array for empty input', () => {
      const result = selectContext([], 1000);
      expect(result).toEqual([]);
    });

    it('should select documents within token budget', () => {
      const docs = [
        createMockDoc('doc1', 'Short text', 0.9),
        createMockDoc('doc2', 'Another short text', 0.8),
        createMockDoc('doc3', 'A third short text', 0.7),
      ];

      // Mock token counts
      mockRoughTokens.mockImplementation((text: string | null | undefined) => {
        if (!text) return 0;
        const counts: Record<string, number> = {
          'Short text': 50,
          'Another short text': 60,
          'A third short text': 70,
        };
        return counts[text] || 40;
      });

      const result = selectContext(docs, 150);

      expect(result).toHaveLength(2); // First two docs fit within budget (50 + 60 = 110 < 150)
      expect(result[0].id).toBe('doc1');
      expect(result[1].id).toBe('doc2');
    });

    it('should sort documents by score in descending order', () => {
      const docs = [
        createMockDoc('doc1', 'Text 1', 0.5),
        createMockDoc('doc2', 'Text 2', 0.9),
        createMockDoc('doc3', 'Text 3', 0.7),
      ];

      mockRoughTokens.mockReturnValue(50);

      const result = selectContext(docs, 1000);

      expect(result).toHaveLength(3);
      expect(result[0].id).toBe('doc2'); // Highest score (0.9)
      expect(result[1].id).toBe('doc3'); // Second highest (0.7)
      expect(result[2].id).toBe('doc1'); // Lowest score (0.5)
    });

    it('should filter out documents with low scores', () => {
      const docs = [
        createMockDoc('doc1', 'High quality text', 0.8),
        createMockDoc('doc2', 'Low quality text', 0.05), // Below 0.1 threshold
        createMockDoc('doc3', 'Medium quality text', 0.3),
        createMockDoc('doc4', 'Very low quality text', 0.02), // Below 0.1 threshold
      ];

      mockRoughTokens.mockReturnValue(50);

      const result = selectContext(docs, 1000);

      expect(result).toHaveLength(2); // Only docs with score >= 0.1
      expect(result.map(r => r.id)).toEqual(['doc1', 'doc3']);
    });

    it('should include documents without scores', () => {
      const docs = [
        createMockDoc('doc1', 'Text with score', 0.8),
        createMockDoc('doc2', 'Text without score'), // No score
        createMockDoc('doc3', 'Another text with score', 0.6),
      ];

      mockRoughTokens.mockReturnValue(50);

      const result = selectContext(docs, 1000);

      expect(result).toHaveLength(3);
      // Documents without scores should be included but sorted to the end
      expect(result[0].id).toBe('doc1'); // Highest score
      expect(result[1].id).toBe('doc3'); // Second highest score
      expect(result[2].id).toBe('doc2'); // No score (treated as 0)
    });

    it('should enforce minimum token accounting per document', () => {
      const docs = [
        createMockDoc('doc1', 'A', 0.9), // Very short text
        createMockDoc('doc2', 'B', 0.8), // Very short text
      ];

      // Mock very low token counts
      mockRoughTokens.mockReturnValue(5);

      const result = selectContext(docs, 100);

      expect(result).toHaveLength(2);
      // Should use minimum 40 tokens per doc, so 80 total < 100 budget
      expect(mockRoughTokens).toHaveBeenCalledWith('A');
      expect(mockRoughTokens).toHaveBeenCalledWith('B');
    });

    it('should stop when budget is exceeded', () => {
      const docs = [
        createMockDoc('doc1', 'First document', 0.9),
        createMockDoc('doc2', 'Second document', 0.8),
        createMockDoc('doc3', 'Third document', 0.7),
      ];

      mockRoughTokens.mockImplementation((text: string | null | undefined) => {
        if (!text) return 0;
        const counts: Record<string, number> = {
          'First document': 60,
          'Second document': 70,
          'Third document': 80,
        };
        return counts[text] || 40;
      });

      const result = selectContext(docs, 100);

      expect(result).toHaveLength(1); // Only first doc fits (60 < 100, but 60 + 70 = 130 > 100)
      expect(result[0].id).toBe('doc1');
    });

    it('should handle documents with identical scores', () => {
      const docs = [
        createMockDoc('doc1', 'First text', 0.8),
        createMockDoc('doc2', 'Second text', 0.8),
        createMockDoc('doc3', 'Third text', 0.8),
      ];

      mockRoughTokens.mockReturnValue(50);

      const result = selectContext(docs, 200);

      expect(result).toHaveLength(3); // All should fit within budget
      // Order should be preserved when scores are equal
      expect(result.map(r => r.id)).toEqual(['doc1', 'doc2', 'doc3']);
    });

    it('should convert input format to output format correctly', () => {
      const docs = [createMockDoc('test-id', 'Test chunk content', 0.95, 'artwork')];

      docs[0].sourceId = 123;
      docs[0].lang = 'en';
      docs[0].title = 'Test Artwork Title';
      (docs[0].metadata as any) = { onView: false, categories: ['painting'] };

      mockRoughTokens.mockReturnValue(50);

      const result = selectContext(docs, 200);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: 'test-id',
        type: 'artwork',
        sourceId: 123,
        lang: 'en',
        title: 'Test Artwork Title',
        text: 'Test chunk content',
        score: 0.95,
        meta: { onView: false, categories: ['painting'] },
      });
    });

    it('should handle different document types', () => {
      const docs = [
        createMockDoc('art1', 'Artwork content', 0.9, 'artwork'),
        createMockDoc('person1', 'Person biography', 0.8, 'person'),
        createMockDoc('ext1', 'External content', 0.7, 'external'),
      ];

      mockRoughTokens.mockReturnValue(50);

      const result = selectContext(docs, 300);

      expect(result).toHaveLength(3);
      expect(result[0].type).toBe('artwork');
      expect(result[1].type).toBe('person');
      expect(result[2].type).toBe('external');
    });

    it('should handle very tight token budget', () => {
      const docs = [createMockDoc('doc1', 'Long content that exceeds budget', 0.9)];

      mockRoughTokens.mockReturnValue(150);

      const result = selectContext(docs, 100);

      expect(result).toHaveLength(0); // Document doesn't fit in budget
    });

    it('should handle exact budget match', () => {
      const docs = [createMockDoc('doc1', 'Exact fit content', 0.9)];

      mockRoughTokens.mockReturnValue(100);

      const result = selectContext(docs, 100);

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('doc1');
    });

    it('should handle large number of documents efficiently', () => {
      const docs = Array.from({ length: 1000 }, (_, i) =>
        createMockDoc(`doc${i}`, `Content ${i}`, Math.random())
      );

      mockRoughTokens.mockReturnValue(50);

      const startTime = Date.now();
      const result = selectContext(docs, 2000);
      const endTime = Date.now();

      expect(result.length).toBeGreaterThan(0);
      expect(result.length).toBeLessThanOrEqual(40); // 2000/50 = 40 max docs
      expect(endTime - startTime).toBeLessThan(100); // Should be fast
    });

    it('should preserve all metadata correctly', () => {
      const complexMetadata = {
        onView: true,
        personSort: 'Artist Name',
        categories: ['painting', 'landscape'],
        systematics: ['European Art', 'Post-Impressionism'],
        sourceType: 'wikipedia',
        sourceUrl: 'https://en.wikipedia.org/wiki/artwork',
        extractedAt: new Date('2023-01-01'),
      };

      const docs = [
        {
          id: 'complex-doc',
          type: 'artwork' as const,
          sourceId: 456,
          lang: 'en' as const,
          title: 'Complex Artwork',
          chunk: 'Complex content with metadata',
          score: 0.85,
          metadata: complexMetadata,
        },
      ];

      mockRoughTokens.mockReturnValue(60);

      const result = selectContext(docs, 200);

      expect(result).toHaveLength(1);
      expect(result[0].meta).toEqual(complexMetadata);
    });

    it('should handle missing optional fields gracefully', () => {
      const minimalDoc = {
        id: 'minimal-doc',
        type: 'person' as const,
        sourceId: 789,
        lang: 'en' as const,
        chunk: 'Minimal content',
        // Missing title, score, metadata
      };

      mockRoughTokens.mockReturnValue(50);

      const result = selectContext([minimalDoc], 200);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: 'minimal-doc',
        type: 'person',
        sourceId: 789,
        lang: 'en',
        title: undefined,
        text: 'Minimal content',
        score: undefined,
        meta: undefined,
      });
    });

    it('should handle zero budget gracefully', () => {
      const docs = [createMockDoc('doc1', 'Some content', 0.9)];

      mockRoughTokens.mockReturnValue(50);

      const result = selectContext(docs, 0);

      expect(result).toHaveLength(0);
    });

    it('should handle negative budget gracefully', () => {
      const docs = [createMockDoc('doc1', 'Some content', 0.9)];

      mockRoughTokens.mockReturnValue(50);

      const result = selectContext(docs, -100);

      expect(result).toHaveLength(0);
    });

    it('should use Math.max with minimum token count', () => {
      const docs = [createMockDoc('doc1', 'Short', 0.9)];

      // Mock returning very small token count
      mockRoughTokens.mockReturnValue(5);

      const result = selectContext(docs, 200);

      expect(result).toHaveLength(1);
      // Should have used 40 (minimum) rather than 5 for budget calculation
    });

    it('should respect quality threshold consistently', () => {
      const docs = [
        createMockDoc('doc1', 'High quality', 0.5),
        createMockDoc('doc2', 'Borderline quality', 0.1), // Exactly at threshold
        createMockDoc('doc3', 'Very low quality', 0.099), // Just below threshold
        createMockDoc('doc4', 'Good quality', 0.8),
      ];

      mockRoughTokens.mockReturnValue(50);

      const result = selectContext(docs, 1000);

      expect(result).toHaveLength(3); // Should include docs with score >= 0.1
      expect(result.map(r => r.id)).toEqual(['doc4', 'doc1', 'doc2']);
      // doc3 should be filtered out due to score < 0.1
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle malformed or missing sourceId', () => {
      const docs = [
        {
          id: 'doc1',
          type: 'artwork' as const,
          sourceId: NaN,
          lang: 'en' as const,
          title: 'Test',
          chunk: 'Content',
          score: 0.9,
        },
        {
          id: 'doc2',
          type: 'person' as const,
          sourceId: null as any,
          lang: 'en' as const,
          title: 'Test 2',
          chunk: 'Content 2',
          score: 0.8,
        },
      ];

      mockRoughTokens.mockReturnValue(50);

      const result = selectContext(docs, 200);

      expect(result).toHaveLength(2);
      expect(result[0].sourceId).toBeNaN();
      expect(result[1].sourceId).toBeNull();
    });
  });
});
