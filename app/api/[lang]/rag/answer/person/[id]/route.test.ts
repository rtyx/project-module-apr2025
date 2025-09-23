import { NextRequest } from 'next/server';
import { POST } from '@/app/api/[lang]/rag/answer/person/[id]/route';
import {
  createPersonContext,
  handleRAGRequest,
} from '@/app/api/[lang]/rag/answer/base-handler';

// Mock the base handler functions
jest.mock('@/app/api/[lang]/rag/answer/base-handler', () => ({
  createPersonContext: jest.fn(),
  handleRAGRequest: jest.fn(),
}));

// Mock MongoDB connection
jest.mock('@/ingest/mongodb/config', () => ({
  getCollection: jest.fn(),
}));

describe('/api/[lang]/rag/answer/person/[id]/route', () => {
  const mockCreatePersonContext = createPersonContext as jest.MockedFunction<
    typeof createPersonContext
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
      url = 'http://localhost:3000/api/en/rag/answer/person/123'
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

    it('should handle successful RAG request for person', async () => {
      const mockPersonContext = {
        type: 'person' as const,
        id: 123,
        lang: 'en' as const,
        history: [],
        person: { id: 123, name: 'Test Artist', dates: '1900-2000' },
      };

      const mockResponse = new Response(
        JSON.stringify({
          answer: 'This is information about the person',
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

      mockCreatePersonContext.mockResolvedValue(mockPersonContext);
      mockHandleRAGRequest.mockResolvedValue(mockResponse);

      const request = createMockRequest({
        q: 'Tell me about this artist',
        lang: 'en',
      });

      const response = await POST(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );

      expect(mockCreatePersonContext).toHaveBeenCalledWith('123', 'en');
      expect(mockHandleRAGRequest).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });

    it('should handle German language request', async () => {
      const mockPersonContext = {
        type: 'person' as const,
        id: 456,
        lang: 'de' as const,
        history: [],
        person: { id: 456, name: 'Deutscher Künstler', dates: '1850-1920' },
      };

      const mockResponse = new Response(
        JSON.stringify({
          answer: 'Das sind Informationen über den Künstler',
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

      mockCreatePersonContext.mockResolvedValue(mockPersonContext);
      mockHandleRAGRequest.mockResolvedValue(mockResponse);

      const request = createMockRequest({
        q: 'Erzählen Sie mir von diesem Künstler',
        lang: 'de',
      });

      const response = await POST(
        request,
        createMockContext({ id: '456', lang: 'de' })
      );

      expect(mockCreatePersonContext).toHaveBeenCalledWith('456', 'de');
      expect(response.status).toBe(200);
    });

    it('should default to English when language is not specified', async () => {
      const mockPersonContext = {
        type: 'person' as const,
        id: 789,
        lang: 'en' as const,
        history: [],
        person: { id: 789, name: 'Default Artist', dates: '1800-1900' },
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

      mockCreatePersonContext.mockResolvedValue(mockPersonContext);
      mockHandleRAGRequest.mockResolvedValue(mockResponse);

      const request = createMockRequest({
        q: 'Tell me about this person',
        // No lang specified
      });

      const response = await POST(
        request,
        createMockContext({ id: '789', lang: 'en' })
      );

      expect(mockCreatePersonContext).toHaveBeenCalledWith('789', 'en');
    });

    it('should handle invalid JSON body gracefully', async () => {
      const mockPersonContext = {
        type: 'person' as const,
        id: 123,
        lang: 'en' as const,
        history: [],
        person: { id: 123, name: 'Test Artist', dates: '1900-2000' },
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

      mockCreatePersonContext.mockResolvedValue(mockPersonContext);
      mockHandleRAGRequest.mockResolvedValue(mockResponse);

      // Create request with invalid JSON
      const request = new NextRequest(
        'http://localhost:3000/api/en/rag/answer/person/123',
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

      expect(mockCreatePersonContext).toHaveBeenCalledWith('123', 'en');
      expect(response.status).toBe(200);
    });

    it('should handle context creation failure', async () => {
      mockCreatePersonContext.mockRejectedValue(new Error('Person not found'));

      const request = createMockRequest({
        q: 'Tell me about this person',
        lang: 'en',
      });

      await expect(
        POST(request, createMockContext({ id: '999', lang: 'en' }))
      ).rejects.toThrow('Person not found');

      expect(mockCreatePersonContext).toHaveBeenCalledWith('999', 'en');
      expect(mockHandleRAGRequest).not.toHaveBeenCalled();
    });

    it('should handle RAG request failure', async () => {
      const mockPersonContext = {
        type: 'person' as const,
        id: 123,
        lang: 'en' as const,
        history: [],
        person: { id: 123, name: 'Test Artist', dates: '1900-2000' },
      };

      mockCreatePersonContext.mockResolvedValue(mockPersonContext);
      mockHandleRAGRequest.mockRejectedValue(
        new Error('RAG processing failed')
      );

      const request = createMockRequest({
        q: 'Tell me about this person',
        lang: 'en',
      });

      await expect(
        POST(request, createMockContext({ id: '123', lang: 'en' }))
      ).rejects.toThrow('RAG processing failed');

      expect(mockCreatePersonContext).toHaveBeenCalledWith('123', 'en');
      expect(mockHandleRAGRequest).toHaveBeenCalled();
    });

    it('should create new request with parsed body to avoid double parsing', async () => {
      const mockPersonContext = {
        type: 'person' as const,
        id: 123,
        lang: 'en' as const,
        history: [],
        person: { id: 123, name: 'Test Artist', dates: '1900-2000' },
      };

      const mockResponse = new Response(JSON.stringify({ answer: 'test' }));

      mockCreatePersonContext.mockResolvedValue(mockPersonContext);
      mockHandleRAGRequest.mockImplementation((req, context) => {
        // Verify that a new request was created
        expect(req).toBeInstanceOf(NextRequest);
        expect(req.method).toBe('POST');
        return Promise.resolve(mockResponse);
      });

      const originalRequestBody = {
        q: 'Test query',
        lang: 'en',
        history: [{ role: 'user' as const, content: 'previous question' }],
      };

      const request = createMockRequest(originalRequestBody);

      const response = await POST(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );

      expect(mockCreatePersonContext).toHaveBeenCalledWith('123', 'en');
      expect(mockHandleRAGRequest).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });

    it('should handle numeric person IDs correctly', async () => {
      const mockPersonContext = {
        type: 'person' as const,
        id: 42,
        lang: 'en' as const,
        history: [],
        person: { id: 42, name: 'Numeric ID Artist', dates: '1950-2020' },
      };

      const mockResponse = new Response(JSON.stringify({ answer: 'success' }));

      mockCreatePersonContext.mockResolvedValue(mockPersonContext);
      mockHandleRAGRequest.mockResolvedValue(mockResponse);

      const request = createMockRequest({
        q: 'Tell me about this person',
        lang: 'en',
      });

      const response = await POST(
        request,
        createMockContext({ id: '42', lang: 'en' })
      );

      expect(mockCreatePersonContext).toHaveBeenCalledWith('42', 'en');
      expect(response.status).toBe(200);
    });

    it('should handle request with conversation history', async () => {
      const mockPersonContext = {
        type: 'person' as const,
        id: 123,
        lang: 'en' as const,
        history: [],
        person: { id: 123, name: 'Test Artist', dates: '1900-2000' },
      };

      const mockResponse = new Response(
        JSON.stringify({ answer: 'response with history' })
      );

      mockCreatePersonContext.mockResolvedValue(mockPersonContext);
      mockHandleRAGRequest.mockResolvedValue(mockResponse);

      const request = createMockRequest({
        q: 'What about their style?',
        lang: 'en',
        history: [
          { role: 'user', content: 'Tell me about this artist' },
          { role: 'assistant', content: 'This artist is known for...' },
        ],
      });

      const response = await POST(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );

      expect(response.status).toBe(200);
    });
  });
});
