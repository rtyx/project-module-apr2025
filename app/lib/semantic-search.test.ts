import { apiLogger } from '@/app/lib/logger';
import { performSemanticSearch } from '@/app/lib/semantic-search';
import { hybridSearch } from '@/rag/stores/es';

// Mock dependencies
jest.mock('@/rag/stores/es', () => ({
  hybridSearch: jest.fn(),
}));

jest.mock('@/rag/embeddings', () => ({
  OpenAIEmbeddings: jest.fn().mockImplementation(() => ({
    embed: jest.fn().mockResolvedValue([[0.1, 0.2, 0.3]]),
  })),
}));

jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  },
}));

describe('semantic-search', () => {
  const mockHybridSearch = hybridSearch as jest.MockedFunction<typeof hybridSearch>;
  const mockApiLogger = apiLogger as jest.Mocked<typeof apiLogger>;

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock all logger methods
    (mockApiLogger.error as jest.Mock).mockImplementation(() => {});
    (mockApiLogger.warn as jest.Mock).mockImplementation(() => {});
    (mockApiLogger.debug as jest.Mock).mockImplementation(() => {});
  });

  describe('performSemanticSearch', () => {
    it('should extract artwork IDs from search results', async () => {
      mockHybridSearch.mockResolvedValue([
        {
          id: 'doc1',
          score: 0.9,
          src: {
            id: 'doc1',
            type: 'artwork',
            sourceId: 12345,
            artworkIds: [12345],
            lang: 'en',
            title: 'Test Artwork 1',
            chunk: 'Test content 1',
            priority: 1,
          },
        },
        {
          id: 'doc2',
          score: 0.8,
          src: {
            id: 'doc2',
            type: 'artwork',
            sourceId: 67890,
            artworkIds: [67890],
            lang: 'en',
            title: 'Test Artwork 2',
            chunk: 'Test content 2',
            priority: 1,
          },
        },
        {
          id: 'doc3',
          score: 0.7,
          src: {
            id: 'doc3',
            type: 'person',
            sourceId: 11111,
            lang: 'en',
            title: 'Test Person',
            chunk: 'Test person content',
            priority: 1,
          },
        },
      ]);

      const result = await performSemanticSearch('impressionist paintings', {
        lang: 'en',
        maxResults: 20,
      });

      expect(result.artworkIds).toEqual([12345, 67890]);
      expect(result.totalResults).toBe(3);
      expect(mockHybridSearch).toHaveBeenCalledWith(
        'impressionist paintings',
        [0.1, 0.2, 0.3],
        20,
        { type: 'artwork', lang: 'en' },
        {
          vectorWeight: 0.6,
          lexicalWeight: 0.4,
          maxResults: 20,
        }
      );
    });

    it('should handle string source IDs', async () => {
      mockHybridSearch.mockResolvedValue([
        {
          id: 'doc1',
          score: 0.9,
          src: {
            id: 'doc1',
            type: 'artwork',
            sourceId: 12345,
            artworkIds: [12345],
            lang: 'en',
            title: 'Test Artwork',
            chunk: 'Test content',
            priority: 1,
          },
        },
      ]);

      const result = await performSemanticSearch('test query', {
        lang: 'en',
      });

      expect(result.artworkIds).toEqual([12345]);
    });

    it('should filter out invalid IDs', async () => {
      mockHybridSearch.mockResolvedValue([
        {
          id: 'doc1',
          score: 0.9,
          src: {
            id: 'doc1',
            type: 'artwork',
            sourceId: NaN,
            artworkIds: [NaN],
            lang: 'en',
            title: 'Test Artwork',
            chunk: 'Test content',
            priority: 1,
          },
        },
        {
          id: 'doc2',
          score: 0.8,
          src: {
            id: 'doc2',
            type: 'artwork',
            sourceId: 12345,
            artworkIds: [12345],
            lang: 'en',
            title: 'Test Artwork 2',
            chunk: 'Test content 2',
            priority: 1,
          },
        },
      ]);

      const result = await performSemanticSearch('test query', {
        lang: 'en',
      });

      expect(result.artworkIds).toEqual([12345]);
    });

    it('should return empty result when no artwork results', async () => {
      mockHybridSearch.mockResolvedValue([
        {
          id: 'doc1',
          score: 0.9,
          src: {
            id: 'doc1',
            type: 'person',
            sourceId: 11111,
            lang: 'en',
            title: 'Test Person',
            chunk: 'Test person content',
            priority: 1,
          },
        },
      ]);

      const result = await performSemanticSearch('test query', {
        lang: 'en',
      });

      expect(result.artworkIds).toEqual([]);
      expect(result.totalResults).toBe(1);
    });

    it('should handle errors gracefully', async () => {
      const error = new Error('Search failed');
      mockHybridSearch.mockRejectedValue(error);

      const result = await performSemanticSearch('test query', {
        lang: 'en',
      });

      expect(result.artworkIds).toEqual([]);
      expect(result.totalResults).toBe(0);
      expect(mockApiLogger.error).toHaveBeenCalledWith(
        {
          error: 'Search failed',
          query: 'test query',
          lang: 'en',
          stack: expect.any(String),
        },
        'Error performing semantic search'
      );
    });

    it('should handle unknown errors', async () => {
      mockHybridSearch.mockRejectedValue('Unknown error');

      const result = await performSemanticSearch('test query', {
        lang: 'en',
      });

      expect(result.artworkIds).toEqual([]);
      expect(result.totalResults).toBe(0);
      expect(mockApiLogger.error).toHaveBeenCalledWith(
        {
          error: 'Unknown error',
          query: 'test query',
          lang: 'en',
          stack: undefined,
        },
        'Error performing semantic search'
      );
    });
  });
});
