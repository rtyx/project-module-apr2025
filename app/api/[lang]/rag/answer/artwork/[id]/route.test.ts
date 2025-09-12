import { NextRequest } from 'next/server';
import { POST } from '@/app/api/[lang]/rag/answer/artwork/[id]/route';
import {
  createArtworkContext,
  handleRAGRequest,
} from '@/app/api/[lang]/rag/answer/base-handler';

// Mock the base handler functions
jest.mock('@/app/api/[lang]/rag/answer/base-handler', () => ({
  createArtworkContext: jest.fn(),
  handleRAGRequest: jest.fn(),
}));

// Mock MongoDB connection
jest.mock('@/ingest/mongodb/config', () => ({
  getCollection: jest.fn(),
}));

describe('/api/[lang]/rag/answer/artwork/[id]/route', () => {
  const mockCreateArtworkContext = createArtworkContext as jest.MockedFunction<
    typeof createArtworkContext
  >;
  const mockHandleRAGRequest = handleRAGRequest as jest.MockedFunction<
    typeof handleRAGRequest
  >;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST', () => {
    const createMockRequest = (
      body: any,
      url = 'http://localhost:3000/api/en/rag/answer/artwork/123'
    ) => {
      return new NextRequest(url, {
        method: 'POST',
        body: JSON.stringify(body),
        headers: {
          'Content-Type': 'application/json',
        },
      });
    };

    const createMockContext = (params: { id: string; lang: string }) => ({
      params: Promise.resolve(params),
    });

    it('should handle successful RAG request for artwork', async () => {
      const mockArtworkContext = {
        type: 'artwork' as const,
        id: 123,
        lang: 'en' as const,
        history: [],
        artwork: {
          id: 123,
          title: 'Test Artwork',
          personListLabel: 'Test Artist',
          dimensions: '100 x 80 cm',
          onView: true,
        },
        personIds: [456],
      };

      const mockResponse = new Response(
        JSON.stringify({
          answer: 'This is information about the artwork',
          citations: [{ id: '1', title: 'Source 1', score: 0.95 }],
          used: {
            lang: 'en',
            k: 5,
            ctxBudget: 1000,
            recall: 10,
            model: 'gpt-4',
          },
        })
      );

      mockCreateArtworkContext.mockResolvedValue(mockArtworkContext);
      mockHandleRAGRequest.mockResolvedValue(mockResponse);

      const request = createMockRequest({
        q: 'Tell me about this artwork',
        lang: 'en',
      });

      const response = await POST(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );

      expect(mockCreateArtworkContext).toHaveBeenCalledWith('123', 'en');
      expect(mockHandleRAGRequest).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });

    it('should handle German language request', async () => {
      const mockArtworkContext = {
        type: 'artwork' as const,
        id: 456,
        lang: 'de' as const,
        history: [],
        artwork: {
          id: 456,
          title: 'Deutsches Kunstwerk',
          personListLabel: 'Deutscher Künstler',
          dimensions: '150 x 100 cm',
          onView: false,
        },
        personIds: [789],
      };

      const mockResponse = new Response(
        JSON.stringify({
          answer: 'Das sind Informationen über das Kunstwerk',
          citations: [],
          used: {
            lang: 'de',
            k: 5,
            ctxBudget: 1000,
            recall: 10,
            model: 'gpt-4',
          },
        })
      );

      mockCreateArtworkContext.mockResolvedValue(mockArtworkContext);
      mockHandleRAGRequest.mockResolvedValue(mockResponse);

      const request = createMockRequest({
        q: 'Erzählen Sie mir von diesem Kunstwerk',
        lang: 'de',
      });

      const response = await POST(
        request,
        createMockContext({ id: '456', lang: 'de' })
      );

      expect(mockCreateArtworkContext).toHaveBeenCalledWith('456', 'de');
      expect(response.status).toBe(200);
    });

    it('should default to English when language is not specified', async () => {
      const mockArtworkContext = {
        type: 'artwork' as const,
        id: 789,
        lang: 'en' as const,
        history: [],
        artwork: {
          id: 789,
          title: 'Default Artwork',
          personListLabel: 'Default Artist',
          dimensions: '200 x 150 cm',
          onView: true,
        },
        personIds: [101],
      };

      const mockResponse = new Response(
        JSON.stringify({
          answer: 'Default English response',
          citations: [],
          used: {
            lang: 'en',
            k: 5,
            ctxBudget: 1000,
            recall: 10,
            model: 'gpt-4',
          },
        })
      );

      mockCreateArtworkContext.mockResolvedValue(mockArtworkContext);
      mockHandleRAGRequest.mockResolvedValue(mockResponse);

      const request = createMockRequest({
        q: 'Tell me about this artwork',
        // No lang specified
      });

      await POST(request, createMockContext({ id: '789', lang: 'en' }));

      expect(mockCreateArtworkContext).toHaveBeenCalledWith('789', 'en');
    });

    it('should handle invalid JSON body gracefully', async () => {
      const mockArtworkContext = {
        type: 'artwork' as const,
        id: 123,
        lang: 'en' as const,
        history: [],
        artwork: {
          id: 123,
          title: 'Test Artwork',
          personListLabel: 'Test Artist',
          dimensions: '100 x 80 cm',
          onView: true,
        },
        personIds: [456],
      };

      const mockResponse = new Response(
        JSON.stringify({
          answer: 'Response with empty body',
          citations: [],
          used: {
            lang: 'en',
            k: 5,
            ctxBudget: 1000,
            recall: 10,
            model: 'gpt-4',
          },
        })
      );

      mockCreateArtworkContext.mockResolvedValue(mockArtworkContext);
      mockHandleRAGRequest.mockResolvedValue(mockResponse);

      // Create request with invalid JSON
      const request = new NextRequest(
        'http://localhost:3000/api/en/rag/answer/artwork/123',
        {
          method: 'POST',
          body: 'invalid json{',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const response = await POST(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );

      expect(mockCreateArtworkContext).toHaveBeenCalledWith('123', 'en');
      expect(response.status).toBe(200);
    });

    it('should handle context creation failure', async () => {
      mockCreateArtworkContext.mockRejectedValue(
        new Error('Artwork not found')
      );

      const request = createMockRequest({
        q: 'Tell me about this artwork',
        lang: 'en',
      });

      await expect(
        POST(request, createMockContext({ id: '999', lang: 'en' }))
      ).rejects.toThrow('Artwork not found');

      expect(mockCreateArtworkContext).toHaveBeenCalledWith('999', 'en');
      expect(mockHandleRAGRequest).not.toHaveBeenCalled();
    });

    it('should handle RAG request failure', async () => {
      const mockArtworkContext = {
        type: 'artwork' as const,
        id: 123,
        lang: 'en' as const,
        history: [],
        artwork: {
          id: 123,
          title: 'Test Artwork',
          personListLabel: 'Test Artist',
          dimensions: '100 x 80 cm',
          onView: true,
        },
        personIds: [456],
      };

      mockCreateArtworkContext.mockResolvedValue(mockArtworkContext);
      mockHandleRAGRequest.mockRejectedValue(
        new Error('RAG processing failed')
      );

      const request = createMockRequest({
        q: 'Tell me about this artwork',
        lang: 'en',
      });

      await expect(
        POST(request, createMockContext({ id: '123', lang: 'en' }))
      ).rejects.toThrow('RAG processing failed');

      expect(mockCreateArtworkContext).toHaveBeenCalledWith('123', 'en');
      expect(mockHandleRAGRequest).toHaveBeenCalled();
    });

    it('should create new request with parsed body to avoid double parsing', async () => {
      const mockArtworkContext = {
        type: 'artwork' as const,
        id: 123,
        lang: 'en' as const,
        history: [],
        artwork: {
          id: 123,
          title: 'Test Artwork',
          personListLabel: 'Test Artist',
          dimensions: '100 x 80 cm',
          onView: true,
        },
        personIds: [456],
      };

      const mockResponse = new Response(JSON.stringify({ answer: 'test' }));

      mockCreateArtworkContext.mockResolvedValue(mockArtworkContext);
      mockHandleRAGRequest.mockImplementation(req => {
        // Verify that a new request was created
        expect(req).toBeInstanceOf(NextRequest);
        expect(req.method).toBe('POST');
        return Promise.resolve(mockResponse);
      });

      const originalRequestBody = {
        q: 'What style is this artwork?',
        lang: 'en',
        history: [
          { role: 'user' as const, content: 'Tell me about this piece' },
        ],
        k: 8,
        maxContextTokens: 2000,
      };

      const request = createMockRequest(originalRequestBody);

      const response = await POST(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );

      expect(mockCreateArtworkContext).toHaveBeenCalledWith('123', 'en');
      expect(mockHandleRAGRequest).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });

    it('should handle numeric artwork IDs correctly', async () => {
      const mockArtworkContext = {
        type: 'artwork' as const,
        id: 42,
        lang: 'en' as const,
        history: [],
        artwork: {
          id: 42,
          title: 'Numeric ID Artwork',
          personListLabel: 'Some Artist',
          dimensions: '50 x 40 cm',
          onView: false,
        },
        personIds: [123],
      };

      const mockResponse = new Response(JSON.stringify({ answer: 'success' }));

      mockCreateArtworkContext.mockResolvedValue(mockArtworkContext);
      mockHandleRAGRequest.mockResolvedValue(mockResponse);

      const request = createMockRequest({
        q: 'Tell me about this artwork',
        lang: 'en',
      });

      const response = await POST(
        request,
        createMockContext({ id: '42', lang: 'en' })
      );

      expect(mockCreateArtworkContext).toHaveBeenCalledWith('42', 'en');
      expect(response.status).toBe(200);
    });

    it('should handle request with conversation history and custom parameters', async () => {
      const mockArtworkContext = {
        type: 'artwork' as const,
        id: 123,
        lang: 'en' as const,
        history: [],
        artwork: {
          id: 123,
          title: 'Test Artwork',
          personListLabel: 'Test Artist',
          dimensions: '100 x 80 cm',
          onView: true,
          multimediaMainImageRef: { items: [{ url: 'test.jpg' }] },
        },
        personIds: [456],
      };

      const mockResponse = new Response(
        JSON.stringify({
          answer: 'response with history and custom params',
          citations: [{ id: '1', title: 'Citation', score: 0.8 }],
        })
      );

      mockCreateArtworkContext.mockResolvedValue(mockArtworkContext);
      mockHandleRAGRequest.mockResolvedValue(mockResponse);

      const request = createMockRequest({
        q: 'What technique was used?',
        lang: 'en',
        history: [
          { role: 'user', content: 'Tell me about this artwork' },
          { role: 'assistant', content: 'This artwork is a painting...' },
        ],
        k: 10,
        maxContextTokens: 3000,
      });

      const response = await POST(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );

      expect(response.status).toBe(200);
    });

    it('should handle artwork without image', async () => {
      const mockArtworkContext = {
        type: 'artwork' as const,
        id: 123,
        lang: 'en' as const,
        history: [],
        artwork: {
          id: 123,
          title: 'Artwork Without Image',
          personListLabel: 'Test Artist',
          dimensions: '100 x 80 cm',
          onView: false,
          multimediaMainImageRef: null,
        },
        personIds: [456],
      };

      const mockResponse = new Response(
        JSON.stringify({
          answer: 'Information about artwork without image',
          citations: [],
          used: {
            lang: 'en',
            k: 5,
            ctxBudget: 1000,
            recall: 10,
            model: 'gpt-4',
          },
        })
      );

      mockCreateArtworkContext.mockResolvedValue(mockArtworkContext);
      mockHandleRAGRequest.mockResolvedValue(mockResponse);

      const request = createMockRequest({
        q: 'Describe this artwork',
        lang: 'en',
      });

      const response = await POST(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );

      expect(response.status).toBe(200);
    });
  });
});
