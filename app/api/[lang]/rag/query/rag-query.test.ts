import { POST } from '@/app/api/[lang]/rag/query/route';
import { OpenAIEmbeddings } from '@/rag/embeddings';
import { knnSearch, lexicalSearch, rrfMerge } from '@/rag/stores/es';
import { Lang } from '@/rag/types';
import { NextRequest } from 'next/server';

// Mock the RAG dependencies
jest.mock('@/rag/embeddings');
jest.mock('@/rag/stores/es', () => ({
  knnSearch: jest.fn(),
  lexicalSearch: jest.fn(),
  rrfMerge: jest.fn(),
}));

// Mock environment variables
const mockEnv = {
  OPENAI_API_KEY: 'test-api-key',
  EMBED_MODEL: 'text-embedding-3-small',
  EMBED_DIMS: '1536',
};

describe('/api/[lang]/rag/query/route', () => {
  const mockKnnSearch = knnSearch as jest.MockedFunction<typeof knnSearch>;
  const mockLexicalSearch = lexicalSearch as jest.MockedFunction<typeof lexicalSearch>;
  const mockRrfMerge = rrfMerge as jest.MockedFunction<typeof rrfMerge>;
  const mockOpenAIEmbeddings = OpenAIEmbeddings as jest.MockedClass<typeof OpenAIEmbeddings>;

  // Store original env vars
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock process.env
    process.env = { ...originalEnv, ...mockEnv };

    // Mock OpenAI embeddings
    const mockEmbeddingsInstance = {
      embed: jest.fn().mockResolvedValue([new Array(1536).fill(0.1)]),
    };
    mockOpenAIEmbeddings.mockReturnValue(mockEmbeddingsInstance as any);
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('POST', () => {
    const createMockRequest = (body: any, searchParams: Record<string, string> = {}) => {
      const url = new URL('http://localhost:3000/api/en/rag/query');
      Object.entries(searchParams).forEach(([key, value]) => {
        url.searchParams.set(key, value);
      });

      return new NextRequest(url.toString(), {
        method: 'POST',
        body: JSON.stringify(body),
        headers: {
          'Content-Type': 'application/json',
        },
      });
    };

    const mockSearchResults = {
      knn: [
        {
          id: '1',
          score: 0.95,
          src: {
            id: '1',
            type: 'artwork' as const,
            sourceId: 123,
            lang: 'en' as Lang,
            title: 'Test Artwork',
            chunk: 'This is a test artwork description',
            onView: true,
            categories: ['painting'],
            systematics: ['modern'],
            priority: 1,
          },
          hi: { chunk: ['Test', 'artwork'] },
        },
      ],
      bm25: [
        {
          id: '2',
          score: 0.85,
          src: {
            id: '2',
            type: 'person' as const,
            sourceId: 456,
            lang: 'en' as Lang,
            title: 'Test Artist',
            chunk: 'This artist is known for their unique style',
            personSort: 'Artist, Test',
            priority: 1,
          },
        },
      ],
    };

    const mockFusedResults = [
      {
        id: '1',
        score: 0.9,
        src: {
          id: '1',
          type: 'artwork' as const,
          sourceId: 123,
          lang: 'en' as Lang,
          title: 'Test Artwork',
          chunk: 'This is a test artwork description',
          onView: true,
          categories: ['painting'],
          systematics: ['modern'],
          priority: 1,
        },
        hi: {
          chunk: ['Test', 'artwork'],
        },
      },
      {
        id: '2',
        score: 0.8,
        src: {
          id: '2',
          type: 'person' as const,
          sourceId: 456,
          lang: 'en' as Lang,
          title: 'Test Artist',
          chunk: 'This artist is known for their unique style',
          personSort: 'Artist, Test',
          priority: 1,
        },
      },
    ];

    beforeEach(() => {
      mockKnnSearch.mockResolvedValue({
        hits: mockSearchResults.knn.map(result => ({
          _id: result.id,
          _score: result.score,
          _source: result.src,
          highlight: result.hi,
        })),
      });
      mockLexicalSearch.mockResolvedValue({
        hits: mockSearchResults.bm25.map(result => ({
          _id: result.id,
          _score: result.score,
          _source: result.src,
          highlight: (result as any).hi,
        })),
      });
      mockRrfMerge.mockReturnValue(mockFusedResults);
    });

    it('should handle successful RAG query request', async () => {
      const request = createMockRequest({
        q: 'Tell me about impressionist paintings',
        lang: 'en',
        k: 5,
      });

      const response = await POST(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.results).toHaveLength(2);
      expect(responseData.results[0].title).toBe('Test Artwork');
      expect(responseData.results[1].title).toBe('Test Artist');

      // Verify embeddings were called
      expect(mockOpenAIEmbeddings).toHaveBeenCalledWith(
        'test-api-key',
        'text-embedding-3-small',
        1536
      );

      // Verify search functions were called
      expect(mockKnnSearch).toHaveBeenCalledWith(
        expect.any(Array),
        50,
        expect.objectContaining({ lang: 'en' })
      );
      expect(mockLexicalSearch).toHaveBeenCalledWith(
        'Tell me about impressionist paintings',
        50,
        expect.objectContaining({ lang: 'en' })
      );
      expect(mockRrfMerge).toHaveBeenCalledWith(
        {
          hits: mockSearchResults.knn.map(result => ({
            _id: result.id,
            _score: result.score,
            _source: result.src,
            highlight: result.hi,
          })),
        },
        {
          hits: mockSearchResults.bm25.map(result => ({
            _id: result.id,
            _score: result.score,
            _source: result.src,
            highlight: (result as any).hi,
          })),
        },
        5
      );
    });

    it('should handle German language query', async () => {
      const request = createMockRequest({
        q: 'Erzähle mir über impressionistische Gemälde',
        lang: 'de',
        k: 3,
      });

      const response = await POST(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(mockKnnSearch).toHaveBeenCalledWith(
        expect.any(Array),
        50,
        expect.objectContaining({ lang: 'de' })
      );
      expect(mockLexicalSearch).toHaveBeenCalledWith(
        'Erzähle mir über impressionistische Gemälde',
        50,
        expect.objectContaining({ lang: 'de' })
      );
    });

    it('should default to English when no language specified', async () => {
      const request = createMockRequest({
        q: 'art query without language',
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockKnnSearch).toHaveBeenCalledWith(
        expect.any(Array),
        50,
        expect.objectContaining({ lang: 'en' })
      );
    });

    it('should handle custom k parameter', async () => {
      const request = createMockRequest({
        q: 'test query',
        k: 15,
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockRrfMerge).toHaveBeenCalledWith(
        {
          hits: mockSearchResults.knn.map(result => ({
            _id: result.id,
            _score: result.score,
            _source: result.src,
            highlight: result.hi,
          })),
        },
        {
          hits: mockSearchResults.bm25.map(result => ({
            _id: result.id,
            _score: result.score,
            _source: result.src,
            highlight: (result as any).hi,
          })),
        },
        15
      );
    });

    it('should enforce k parameter limits', async () => {
      const request = createMockRequest({
        q: 'test query',
        k: 100, // Above max limit
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockRrfMerge).toHaveBeenCalledWith(
        {
          hits: mockSearchResults.knn.map(result => ({
            _id: result.id,
            _score: result.score,
            _source: result.src,
            highlight: result.hi,
          })),
        },
        {
          hits: mockSearchResults.bm25.map(result => ({
            _id: result.id,
            _score: result.score,
            _source: result.src,
            highlight: (result as any).hi,
          })),
        },
        20 // Capped at 20
      );
    });

    it('should handle custom filters', async () => {
      const request = createMockRequest({
        q: 'art query',
        filters: {
          type: ['artwork'],
          sourceId: [123, 456],
          onView: true,
        },
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockKnnSearch).toHaveBeenCalledWith(
        expect.any(Array),
        50,
        expect.objectContaining({
          type: ['artwork'],
          sourceId: [123, 456],
          onView: true,
          lang: 'en' as Lang, // Should inject default language
        })
      );
    });

    it('should return debug information when debug=1', async () => {
      const request = createMockRequest({ q: 'debug query', k: 5 }, { debug: '1' });

      const response = await POST(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.debug).toBeDefined();
      expect(responseData.debug.k).toBe(5);
      expect(responseData.debug.recall).toBe(50);
      expect(responseData.debug.filters).toBeDefined();
    });

    it('should not return debug information when debug is not set', async () => {
      const request = createMockRequest({
        q: 'normal query',
      });

      const response = await POST(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.debug).toBeUndefined();
    });

    it('should handle empty query error', async () => {
      const request = createMockRequest({
        q: '',
        lang: 'en',
      });

      const response = await POST(request);
      const errorData = await response.json();

      expect(response.status).toBe(400);
      expect(errorData.error).toBe('Empty query');
      expect(mockKnnSearch).not.toHaveBeenCalled();
      expect(mockLexicalSearch).not.toHaveBeenCalled();
    });

    it('should handle missing query error', async () => {
      const request = createMockRequest({
        lang: 'en',
        // No 'q' parameter
      });

      const response = await POST(request);
      const errorData = await response.json();

      expect(response.status).toBe(400);
      expect(errorData.error).toBe('Empty query');
    });

    it('should handle invalid JSON body gracefully', async () => {
      const request = new NextRequest('http://localhost:3000/api/en/rag/query', {
        method: 'POST',
        body: 'invalid json{',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await POST(request);
      const errorData = await response.json();

      expect(response.status).toBe(400);
      expect(errorData.error).toBe('Empty query');
    });

    it('should handle embedding API failure', async () => {
      const mockEmbeddingsInstance = {
        embed: jest.fn().mockRejectedValue(new Error('OpenAI API error')),
      };
      mockOpenAIEmbeddings.mockReturnValue(mockEmbeddingsInstance as any);

      const request = createMockRequest({
        q: 'test query',
      });

      const response = await POST(request);
      const errorData = await response.json();

      expect(response.status).toBe(500);
      expect(errorData.error).toBe('OpenAI API error');
    });

    it('should handle search service failures', async () => {
      mockKnnSearch.mockRejectedValue(new Error('Elasticsearch connection error'));

      const request = createMockRequest({
        q: 'test query',
      });

      const response = await POST(request);
      const errorData = await response.json();

      expect(response.status).toBe(500);
      expect(errorData.error).toBe('Elasticsearch connection error');
    });

    it('should handle whitespace-only query as empty', async () => {
      const request = createMockRequest({
        q: '   \n\t   ',
        lang: 'en',
      });

      const response = await POST(request);
      const errorData = await response.json();

      expect(response.status).toBe(400);
      expect(errorData.error).toBe('Empty query');
    });

    it('should properly format results with snippet truncation', async () => {
      const longChunk = 'A'.repeat(500);
      mockRrfMerge.mockReturnValue([
        {
          id: '1',
          score: 0.9,
          src: {
            id: '1',
            type: 'artwork' as const,
            sourceId: 123,
            lang: 'en' as Lang,
            title: 'Long Description Artwork',
            chunk: longChunk,
            priority: 1,
          },
        },
      ]);

      const request = createMockRequest({
        q: 'test query',
      });

      const response = await POST(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.results[0].snippet).toHaveLength(400); // Truncated to 400 chars
    });

    it('should use default k value when k is not provided', async () => {
      const request = createMockRequest({
        q: 'test query without k',
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockRrfMerge).toHaveBeenCalledWith(
        {
          hits: mockSearchResults.knn.map(result => ({
            _id: result.id,
            _score: result.score,
            _source: result.src,
            highlight: result.hi,
          })),
        },
        {
          hits: mockSearchResults.bm25.map(result => ({
            _id: result.id,
            _score: result.score,
            _source: result.src,
            highlight: (result as any).hi,
          })),
        },
        8 // Default k=8
      );
    });

    it('should handle non-finite k values', async () => {
      const request = createMockRequest({
        q: 'test query',
        k: 'invalid',
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockRrfMerge).toHaveBeenCalledWith(
        {
          hits: mockSearchResults.knn.map(result => ({
            _id: result.id,
            _score: result.score,
            _source: result.src,
            highlight: result.hi,
          })),
        },
        {
          hits: mockSearchResults.bm25.map(result => ({
            _id: result.id,
            _score: result.score,
            _source: result.src,
            highlight: (result as any).hi,
          })),
        },
        8 // Default k=8
      );
    });
  });
});
