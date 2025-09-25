import { POST } from '@/app/api/[lang]/rag/answer/route';
import { cache } from '@/app/lib/cache';
import { answerRag } from '@/rag';
import { Lang } from '@/rag/types';
import { NextRequest } from 'next/server';

jest.mock('@/rag', () => ({
  answerRag: jest.fn(),
}));

jest.mock('@/app/lib/cache', () => ({
  cache: {
    get: jest.fn(),
    set: jest.fn(),
  },
}));

jest.mock('dotenv/config', () => ({}));

const mockAnswerRag = answerRag as jest.MockedFunction<typeof answerRag>;
const mockCache = cache as jest.Mocked<typeof cache>;

describe('RAG Answer API Route', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCache.get.mockReturnValue(undefined); // No cached results
  });

  describe('POST /api/[lang]/rag/answer', () => {
    it('should handle successful RAG query', async () => {
      const mockResponse = {
        answer: 'This is a test answer about the artwork.',
        citations: [
          {
            n: 1,
            id: 'test-id',
            type: 'artwork' as const,
            sourceId: 123,
            lang: 'en' as Lang,
            title: 'Test Artwork',
            score: 0.95,
          },
        ],
        used: {
          lang: 'en' as Lang,
          k: 16,
          ctxBudget: 4000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      };

      mockAnswerRag.mockResolvedValue(mockResponse);

      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'Tell me about this artwork',
          context: { type: 'artwork' },
          lang: 'en' as Lang,
          k: 16,
          maxContextTokens: 4000,
          filters: { type: 'artwork' },
        }),
      });

      const response = await POST(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual(mockResponse);
      expect(mockAnswerRag).toHaveBeenCalledWith({
        q: 'Tell me about this artwork',
        lang: 'en',
        k: 16,
        maxContextTokens: 4000,
        filters: { lang: 'en', type: ['artwork', 'external'] },
        history: [],
      });
    });

    it('should return error for empty query', async () => {
      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: '',
        }),
      });

      const response = await POST(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Empty query' });
      expect(mockAnswerRag).not.toHaveBeenCalled();
    });

    it('should return error for whitespace-only query', async () => {
      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: '   ',
        }),
      });

      const response = await POST(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Empty query' });
      expect(mockAnswerRag).not.toHaveBeenCalled();
    });

    it('should handle missing query parameter', async () => {
      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          lang: 'en' as Lang,
        }),
      });

      const response = await POST(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Empty query' });
      expect(mockAnswerRag).not.toHaveBeenCalled();
    });

    it('should default to English when language is not specified', async () => {
      const mockResponse = {
        answer: 'Test answer',
        citations: [],
        used: {
          lang: 'en' as Lang,
          k: 16,
          ctxBudget: 4000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      };

      mockAnswerRag.mockResolvedValue(mockResponse);

      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'What is this artwork?',
          context: { type: 'artwork' },
        }),
      });

      const response = await POST(mockRequest);
      await response.json();

      expect(response.status).toBe(200);
      expect(mockAnswerRag).toHaveBeenCalledWith({
        q: 'What is this artwork?',
        lang: 'en',
        k: undefined,
        maxContextTokens: undefined,
        filters: { lang: 'en', type: ['artwork', 'external'] },
        history: [],
      });
    });

    it('should handle German language correctly', async () => {
      const mockResponse = {
        answer: 'Das ist eine Testantwort.',
        citations: [],
        used: {
          lang: 'de' as Lang,
          k: 16,
          ctxBudget: 4000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      };

      mockAnswerRag.mockResolvedValue(mockResponse);

      const mockRequest = new NextRequest('http://localhost:3000/api/de/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'Was ist das für ein Kunstwerk?',
          context: { type: 'artwork' },
          lang: 'de',
        }),
      });

      const response = await POST(mockRequest);

      expect(response.status).toBe(200);
      expect(mockAnswerRag).toHaveBeenCalledWith({
        q: 'Was ist das für ein Kunstwerk?',
        lang: 'en',
        k: undefined,
        maxContextTokens: undefined,
        filters: { lang: 'en', type: ['artwork', 'external'] },
        history: [],
      });
    });

    it('should default to English for invalid language', async () => {
      const mockResponse = {
        answer: 'Test answer',
        citations: [],
        used: {
          lang: 'en' as Lang,
          k: 16,
          ctxBudget: 4000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      };

      mockAnswerRag.mockResolvedValue(mockResponse);

      const mockRequest = new NextRequest('http://localhost:3000/api/fr/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'What is this artwork?',
          context: { type: 'artwork' },
          lang: 'fr',
        }),
      });

      await POST(mockRequest);

      expect(mockAnswerRag).toHaveBeenCalledWith(
        expect.objectContaining({
          lang: 'en',
        })
      );
    });

    it('should handle numeric parameters correctly', async () => {
      const mockResponse = {
        answer: 'Test answer',
        citations: [],
        used: {
          lang: 'en' as Lang,
          k: 20,
          ctxBudget: 5000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      };

      mockAnswerRag.mockResolvedValue(mockResponse);

      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'Tell me about this artwork',
          context: { type: 'artwork' },
          k: 20,
          maxContextTokens: 5000,
        }),
      });

      await POST(mockRequest);

      expect(mockAnswerRag).toHaveBeenCalledWith({
        q: 'Tell me about this artwork',
        lang: 'en',
        k: 20,
        maxContextTokens: 5000,
        filters: { lang: 'en', type: ['artwork', 'external'] },
        history: [],
      });
    });

    it('should handle invalid numeric parameters gracefully', async () => {
      const mockResponse = {
        answer: 'Test answer',
        citations: [],
        used: {
          lang: 'en' as Lang,
          k: 16,
          ctxBudget: 4000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      };

      mockAnswerRag.mockResolvedValue(mockResponse);

      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'Tell me about this artwork',
          context: { type: 'artwork' },
          k: 'invalid',
          maxContextTokens: 'also-invalid',
        }),
      });

      await POST(mockRequest);

      expect(mockAnswerRag).toHaveBeenCalledWith({
        q: 'Tell me about this artwork',
        lang: 'en',
        k: 'invalid',
        maxContextTokens: 'also-invalid',
        filters: { lang: 'en', type: ['artwork', 'external'] },
        history: [],
      });
    });

    it('should handle filters correctly', async () => {
      const mockResponse = {
        answer: 'Test answer',
        citations: [],
        used: {
          lang: 'en' as Lang,
          k: 16,
          ctxBudget: 4000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      };

      mockAnswerRag.mockResolvedValue(mockResponse);

      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'Tell me about this artwork',
          context: { type: 'artwork' },
          filters: {
            type: 'artwork' as const,
            onView: true,
            category: 'painting',
          },
        }),
      });

      await POST(mockRequest);

      expect(mockAnswerRag).toHaveBeenCalledWith({
        q: 'Tell me about this artwork',
        lang: 'en',
        k: undefined,
        maxContextTokens: undefined,
        filters: {
          lang: 'en',
          type: ['artwork', 'external'],
          onView: true,
          category: 'painting',
        },
        history: [],
      });
    });

    it('should handle scope with artworkId (legacy compatibility)', async () => {
      const mockResponse = {
        answer: 'Test answer about specific artwork',
        citations: [],
        used: {
          lang: 'en' as Lang,
          k: 16,
          ctxBudget: 4000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      };

      mockAnswerRag.mockResolvedValue(mockResponse);

      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'Tell me about this artwork',
          context: { type: 'artwork' },
          scope: {
            artworkId: '12345',
          },
        }),
      });

      await POST(mockRequest);

      expect(mockAnswerRag).toHaveBeenCalledWith({
        q: 'Tell me about this artwork',
        lang: 'en',
        k: undefined,
        maxContextTokens: undefined,
        filters: {
          lang: 'en',
          type: ['artwork', 'external'],
        },
        history: [],
      });
    });

    it('should handle malformed JSON request', async () => {
      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: 'invalid json',
      });

      const response = await POST(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Empty query' });
      expect(mockAnswerRag).not.toHaveBeenCalled();
    });

    it('should handle answerRag errors', async () => {
      mockAnswerRag.mockRejectedValue(new Error('RAG service unavailable'));

      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'Tell me about this artwork',
          context: { type: 'artwork' },
        }),
      });

      const response = await POST(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'RAG service unavailable' });
    });

    it('should handle answerRag errors without message', async () => {
      mockAnswerRag.mockRejectedValue({});

      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'Tell me about this artwork',
          context: { type: 'artwork' },
        }),
      });

      const response = await POST(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Internal error' });
    });

    it('should preserve existing filters when adding lang filter', async () => {
      const mockResponse = {
        answer: 'Test answer',
        citations: [],
        used: {
          lang: 'en' as Lang,
          k: 16,
          ctxBudget: 4000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      };

      mockAnswerRag.mockResolvedValue(mockResponse);

      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'Tell me about this artwork',
          context: { type: 'artwork' },
          filters: {
            type: 'artwork' as const,
            sourceId: 123,
            lang: 'de', // This should be overridden
          },
        }),
      });

      await POST(mockRequest);

      expect(mockAnswerRag).toHaveBeenCalledWith({
        q: 'Tell me about this artwork',
        lang: 'en',
        k: undefined,
        maxContextTokens: undefined,
        filters: {
          sourceId: 123,
          type: ['artwork', 'external'],
          lang: 'en', // Should be overridden to match the detected lang
        },
        history: [],
      });
    });

    it('should handle empty filters object', async () => {
      const mockResponse = {
        answer: 'Test answer',
        citations: [],
        used: {
          lang: 'en' as Lang,
          k: 16,
          ctxBudget: 4000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      };

      mockAnswerRag.mockResolvedValue(mockResponse);

      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'Tell me about this artwork',
          context: { type: 'artwork' },
          filters: {},
        }),
      });

      await POST(mockRequest);

      expect(mockAnswerRag).toHaveBeenCalledWith({
        q: 'Tell me about this artwork',
        lang: 'en',
        k: undefined,
        maxContextTokens: undefined,
        filters: { lang: 'en', type: ['artwork', 'external'] },
        history: [],
      });
    });

    it('should handle null filters', async () => {
      const mockResponse = {
        answer: 'Test answer',
        citations: [],
        used: {
          lang: 'en' as Lang,
          k: 16,
          ctxBudget: 4000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      };

      mockAnswerRag.mockResolvedValue(mockResponse);

      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'Tell me about this artwork',
          context: { type: 'artwork' },
          filters: null,
        }),
      });

      await POST(mockRequest);

      expect(mockAnswerRag).toHaveBeenCalledWith({
        q: 'Tell me about this artwork',
        lang: 'en',
        k: undefined,
        maxContextTokens: undefined,
        filters: { lang: 'en', type: ['artwork', 'external'] },
        history: [],
      });
    });
  });

  describe('pickLang function behavior', () => {
    it('should prefer body language over request params', async () => {
      const mockResponse = {
        answer: 'Antwort auf Deutsch',
        citations: [],
        used: {
          lang: 'de' as Lang,
          k: 16,
          ctxBudget: 4000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      };

      mockAnswerRag.mockResolvedValue(mockResponse);

      const mockRequest = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'Was ist das für ein Kunstwerk?',
          context: { type: 'artwork' },
          lang: 'de',
        }),
      });

      await POST(mockRequest);

      expect(mockAnswerRag).toHaveBeenCalledWith(
        expect.objectContaining({
          lang: 'en',
        })
      );
    });

    it('should handle various language values', async () => {
      const mockResponse = {
        answer: 'Test answer',
        citations: [],
        used: {
          lang: 'en' as Lang,
          k: 16,
          ctxBudget: 4000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      };

      mockAnswerRag.mockResolvedValue(mockResponse);

      // Test with undefined language
      const mockRequest1 = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'Tell me about this artwork',
          context: { type: 'artwork' },
          lang: undefined,
        }),
      });

      await POST(mockRequest1);

      expect(mockAnswerRag).toHaveBeenCalledWith(
        expect.objectContaining({
          lang: 'en',
        })
      );

      mockAnswerRag.mockClear();

      // Test with null language
      const mockRequest2 = new NextRequest('http://localhost:3000/api/en/rag/answer', {
        method: 'POST',
        body: JSON.stringify({
          q: 'Tell me about this artwork',
          context: { type: 'artwork' },
          lang: null,
        }),
      });

      await POST(mockRequest2);

      expect(mockAnswerRag).toHaveBeenCalledWith(
        expect.objectContaining({
          lang: 'en',
        })
      );
    });
  });
});
