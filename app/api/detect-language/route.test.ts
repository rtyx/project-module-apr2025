import { POST } from '@/app/api/detect-language/route';
import { NextRequest } from 'next/server';

// Mock global fetch
global.fetch = jest.fn();

// Mock console methods
const originalConsole = console;
beforeAll(() => {
  global.console = {
    ...console,
    warn: jest.fn(),
    error: jest.fn(),
  };
});

afterAll(() => {
  global.console = originalConsole;
});

describe('/api/detect-language API Route', () => {
  const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      OPENAI_API_KEY: 'sk-test-key-12345',
    };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  const createMockRequest = (body: any) => {
    return new NextRequest('http://localhost:3000/api/detect-language', {
      method: 'POST',
      body: JSON.stringify(body),
      headers: {
        'Content-Type': 'application/json',
      },
    });
  };

  describe('Successful language detection', () => {
    it('should detect German language correctly', async () => {
      const mockOpenAIResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: 'de',
              },
            },
          ],
        }),
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const request = createMockRequest({
        text: 'Hallo, wie geht es dir heute?',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'de' });

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/chat/completions',
        expect.objectContaining({
          method: 'POST',
          headers: {
            Authorization: 'Bearer sk-test-key-12345',
            'Content-Type': 'application/json',
          },
          body: expect.stringContaining('Hallo, wie geht es dir heute?'),
        })
      );
    });

    it('should detect English language correctly', async () => {
      const mockOpenAIResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: 'en',
              },
            },
          ],
        }),
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const request = createMockRequest({
        text: 'Hello, how are you doing today?',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'en' });

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/chat/completions',
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('Hello, how are you doing today?'),
        })
      );
    });

    it('should return unknown for uncertain language detection', async () => {
      const mockOpenAIResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: 'fr',
              },
            },
          ],
        }),
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const request = createMockRequest({
        text: 'Bonjour, comment allez-vous?',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'unknown' });
    });

    it('should handle mixed case language responses', async () => {
      const mockOpenAIResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: 'DE',
              },
            },
          ],
        }),
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const request = createMockRequest({
        text: 'Das ist ein Test',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'de' });
    });

    it('should handle language responses with whitespace', async () => {
      const mockOpenAIResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: '  en  ',
              },
            },
          ],
        }),
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const request = createMockRequest({
        text: 'This is a test',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'en' });
    });
  });

  describe('Input validation', () => {
    it('should return 400 for missing text parameter', async () => {
      const request = createMockRequest({});

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Text is required' });
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should return 400 for null text parameter', async () => {
      const request = createMockRequest({ text: null });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Text is required' });
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should return 400 for non-string text parameter', async () => {
      const request = createMockRequest({ text: 123 });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Text is required' });
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should return 400 for empty string text parameter', async () => {
      const request = createMockRequest({ text: '' });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Text is required' });
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should handle array as text parameter', async () => {
      const request = createMockRequest({ text: ['hello', 'world'] });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Text is required' });
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should handle object as text parameter', async () => {
      const request = createMockRequest({ text: { message: 'hello' } });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Text is required' });
      expect(mockFetch).not.toHaveBeenCalled();
    });
  });

  describe('OpenAI API error handling', () => {
    it('should return unknown when OpenAI API fails', async () => {
      const mockOpenAIResponse = {
        ok: false,
        status: 401,
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const request = createMockRequest({
        text: 'Test text for failed API',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'unknown' });
      expect(console.warn).toHaveBeenCalledWith(
        'OpenAI language detection failed:',
        401
      );
    });

    it('should return unknown when OpenAI API returns 500', async () => {
      const mockOpenAIResponse = {
        ok: false,
        status: 500,
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const request = createMockRequest({
        text: 'Test text for server error',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'unknown' });
      expect(console.warn).toHaveBeenCalledWith(
        'OpenAI language detection failed:',
        500
      );
    });

    it('should return unknown when OpenAI API rate limited', async () => {
      const mockOpenAIResponse = {
        ok: false,
        status: 429,
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const request = createMockRequest({
        text: 'Test text for rate limit',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'unknown' });
      expect(console.warn).toHaveBeenCalledWith(
        'OpenAI language detection failed:',
        429
      );
    });
  });

  describe('OpenAI API response parsing', () => {
    it('should handle malformed OpenAI response', async () => {
      const mockOpenAIResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          choices: [],
        }),
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const request = createMockRequest({
        text: 'Test text with malformed response',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'unknown' });
    });

    it('should handle missing choices in OpenAI response', async () => {
      const mockOpenAIResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({}),
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const request = createMockRequest({
        text: 'Test text with missing choices',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'unknown' });
    });

    it('should handle missing message in OpenAI response', async () => {
      const mockOpenAIResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          choices: [{}],
        }),
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const request = createMockRequest({
        text: 'Test text with missing message',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'unknown' });
    });

    it('should handle missing content in OpenAI response', async () => {
      const mockOpenAIResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          choices: [
            {
              message: {},
            },
          ],
        }),
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const request = createMockRequest({
        text: 'Test text with missing content',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'unknown' });
    });
  });

  describe('Network and unexpected errors', () => {
    it('should handle network errors gracefully', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const request = createMockRequest({
        text: 'Test text with network error',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'unknown' });
      expect(console.error).toHaveBeenCalledWith(
        'Language detection error:',
        expect.any(Object)
      );
    });

    it('should handle JSON parsing errors', async () => {
      const request = new NextRequest(
        'http://localhost:3000/api/detect-language',
        {
          method: 'POST',
          body: 'invalid json',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'unknown' });
      expect(console.error).toHaveBeenCalledWith(
        'Language detection error:',
        expect.any(Object)
      );
    });

    it('should handle OpenAI API JSON parsing errors', async () => {
      const mockOpenAIResponse = {
        ok: true,
        json: jest.fn().mockRejectedValue(new Error('JSON parsing failed')),
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const request = createMockRequest({
        text: 'Test text with JSON error',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'unknown' });
      expect(console.error).toHaveBeenCalledWith(
        'Language detection error:',
        expect.any(Object)
      );
    });
  });

  describe('OpenAI API request structure', () => {
    it('should send correct request structure to OpenAI', async () => {
      const mockOpenAIResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: 'en',
              },
            },
          ],
        }),
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const testText = 'This is a test message';
      const request = createMockRequest({ text: testText });

      await POST(request);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/chat/completions',
        expect.objectContaining({
          method: 'POST',
          headers: {
            Authorization: 'Bearer sk-test-key-12345',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content:
                  'Detect the language of the given text. Respond with only "de" for German, "en" for English, or "unknown" if uncertain. Be very accurate.',
              },
              {
                role: 'user',
                content: `Detect language: "${testText}"`,
              },
            ],
            max_tokens: 5,
            temperature: 0,
          }),
        })
      );
    });

    it('should handle long text input', async () => {
      const mockOpenAIResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: 'en',
              },
            },
          ],
        }),
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const longText =
        'This is a very long text that contains multiple sentences and should still be processed correctly by the language detection API. '.repeat(
          10
        );
      const request = createMockRequest({ text: longText });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'en' });
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/chat/completions',
        expect.objectContaining({
          body: expect.stringContaining(longText),
        })
      );
    });

    it('should handle special characters in text', async () => {
      const mockOpenAIResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: 'de',
              },
            },
          ],
        }),
      };
      mockFetch.mockResolvedValue(mockOpenAIResponse as any);

      const specialText =
        'Schöne Grüße aus München! Wie geht es Ihnen? äöüß @#$%';
      const request = createMockRequest({ text: specialText });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ language: 'de' });
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/chat/completions',
        expect.objectContaining({
          body: expect.stringContaining(specialText),
        })
      );
    });
  });
});
