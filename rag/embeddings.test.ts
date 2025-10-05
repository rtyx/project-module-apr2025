/**
 * Unit tests for the OpenAI Embeddings module
 * Tests the OpenAI embeddings service wrapper functionality
 */

import { OpenAIEmbeddings } from './embeddings';

// Mock fetch globally
global.fetch = jest.fn();
const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;

describe('OpenAIEmbeddings', () => {
  // Store original environment variables
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset environment
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('Constructor', () => {
    it('should initialize with provided parameters', () => {
      const embeddings = new OpenAIEmbeddings('test-key', 'text-embedding-ada-002', 1536);

      expect(embeddings.dims).toBe(1536);
    });

    it('should initialize with environment variables', () => {
      process.env.OPENAI_API_KEY = 'env-api-key';
      process.env.EMBED_MODEL = 'text-embedding-3-large';
      process.env.EMBED_DIMS = '3072';

      const embeddings = new OpenAIEmbeddings();

      expect(embeddings.dims).toBe(3072);
    });

    it('should use default values when environment variables are not set', () => {
      delete process.env.EMBED_MODEL;
      delete process.env.EMBED_DIMS;
      process.env.OPENAI_API_KEY = 'test-key';

      const embeddings = new OpenAIEmbeddings();

      expect(embeddings.dims).toBe(1536);
    });

    it('should throw error when API key is missing', () => {
      delete process.env.OPENAI_API_KEY;

      expect(() => new OpenAIEmbeddings()).toThrow('OPENAI_API_KEY missing');
    });

    it('should throw error when API key is empty string', () => {
      expect(() => new OpenAIEmbeddings('')).toThrow('OPENAI_API_KEY missing');
    });
  });

  describe('embed', () => {
    let embeddings: OpenAIEmbeddings;

    beforeEach(() => {
      embeddings = new OpenAIEmbeddings('test-api-key', 'text-embedding-3-small', 1536);
    });

    it('should successfully embed single text', async () => {
      const mockResponse = {
        data: [{ embedding: new Array(1536).fill(0.1) }],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      } as Response);

      const result = await embeddings.embed(['Hello world']);

      expect(result).toHaveLength(1);
      expect(result[0]).toHaveLength(1536);
      expect(result[0][0]).toBe(0.1);

      expect(mockFetch).toHaveBeenCalledWith('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer test-api-key',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input: ['Hello world'],
          model: 'text-embedding-3-small',
        }),
      });
    });

    it('should successfully embed multiple texts', async () => {
      const mockResponse = {
        data: [
          { embedding: new Array(1536).fill(0.1) },
          { embedding: new Array(1536).fill(0.2) },
          { embedding: new Array(1536).fill(0.3) },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      } as Response);

      const texts = ['First text', 'Second text', 'Third text'];
      const result = await embeddings.embed(texts);

      expect(result).toHaveLength(3);
      expect(result[0][0]).toBe(0.1);
      expect(result[1][0]).toBe(0.2);
      expect(result[2][0]).toBe(0.3);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/embeddings',
        expect.objectContaining({
          body: JSON.stringify({
            input: texts,
            model: 'text-embedding-3-small',
          }),
        })
      );
    });

    it('should handle large batches by chunking into groups of 64', async () => {
      // Create 100 texts to trigger batching
      const texts = Array.from({ length: 100 }, (_, i) => `Text ${i}`);

      const mockResponse1 = {
        data: Array.from({ length: 64 }, (_, i) => ({
          embedding: new Array(1536).fill(0.1 + i * 0.001),
        })),
      };

      const mockResponse2 = {
        data: Array.from({ length: 36 }, (_, i) => ({
          embedding: new Array(1536).fill(0.2 + i * 0.001),
        })),
      };

      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockResponse1),
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockResponse2),
        } as Response);

      const result = await embeddings.embed(texts);

      expect(result).toHaveLength(100);
      expect(mockFetch).toHaveBeenCalledTimes(2);

      // First batch should have 64 items
      expect(mockFetch).toHaveBeenNthCalledWith(
        1,
        'https://api.openai.com/v1/embeddings',
        expect.objectContaining({
          body: expect.stringContaining(`"input":["Text 0","Text 1","Text 2"`),
        })
      );

      // Second batch should have 36 items
      expect(mockFetch).toHaveBeenNthCalledWith(
        2,
        'https://api.openai.com/v1/embeddings',
        expect.objectContaining({
          body: expect.stringContaining(`"input":["Text 64","Text 65","Text 66"`),
        })
      );
    });

    it('should handle exact batch size of 64', async () => {
      const texts = Array.from({ length: 64 }, (_, i) => `Text ${i}`);

      const mockResponse = {
        data: Array.from({ length: 64 }, (_, i) => ({
          embedding: new Array(1536).fill(0.1),
        })),
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      } as Response);

      const result = await embeddings.embed(texts);

      expect(result).toHaveLength(64);
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should handle empty input array', async () => {
      const result = await embeddings.embed([]);

      expect(result).toEqual([]);
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should handle API error responses', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        text: () => Promise.resolve('Unauthorized'),
      } as Response);

      await expect(embeddings.embed(['Test text'])).rejects.toThrow(
        'Embeddings failed: 401 Unauthorized'
      );
    });

    it('should handle API error with JSON response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 429,
        text: () => Promise.resolve('{"error": {"message": "Rate limit exceeded"}}'),
      } as Response);

      await expect(embeddings.embed(['Test text'])).rejects.toThrow(
        'Embeddings failed: 429 {"error": {"message": "Rate limit exceeded"}}'
      );
    });

    it('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(embeddings.embed(['Test text'])).rejects.toThrow('Network error');
    });

    it('should handle malformed API response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ data: null }),
      } as Response);

      await expect(embeddings.embed(['Test text'])).rejects.toThrow();
    });

    it('should handle API response with missing embeddings', async () => {
      const mockResponse = {
        data: [{ embedding: null }, { embedding: new Array(1536).fill(0.1) }],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      } as Response);

      const result = await embeddings.embed(['First', 'Second']);
      expect(result).toEqual([null, new Array(1536).fill(0.1)]);
    });

    it('should preserve order in batched requests', async () => {
      // Create texts in specific order
      const texts = ['A', 'B', 'C', 'D', 'E'];

      // Mock responses that return embeddings with identifiable patterns
      const mockResponse = {
        data: [
          { embedding: [1, 0, 0] }, // A
          { embedding: [0, 1, 0] }, // B
          { embedding: [0, 0, 1] }, // C
          { embedding: [1, 1, 0] }, // D
          { embedding: [1, 0, 1] }, // E
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      } as Response);

      const result = await embeddings.embed(texts);

      expect(result).toEqual([
        [1, 0, 0], // A
        [0, 1, 0], // B
        [0, 0, 1], // C
        [1, 1, 0], // D
        [1, 0, 1], // E
      ]);
    });

    it('should use correct model in API request', async () => {
      const customEmbeddings = new OpenAIEmbeddings('test-key', 'text-embedding-3-large', 3072);

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            data: [{ embedding: new Array(3072).fill(0.5) }],
          }),
      } as Response);

      await customEmbeddings.embed(['Test']);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/embeddings',
        expect.objectContaining({
          body: JSON.stringify({
            input: ['Test'],
            model: 'text-embedding-3-large',
          }),
        })
      );
    });

    it('should handle different dimensions correctly', async () => {
      const embeddings512 = new OpenAIEmbeddings('test-key', 'text-embedding-3-small', 512);
      const embeddings3072 = new OpenAIEmbeddings('test-key', 'text-embedding-3-large', 3072);

      expect(embeddings512.dims).toBe(512);
      expect(embeddings3072.dims).toBe(3072);
    });
  });

  describe('Integration scenarios', () => {
    it('should handle realistic museum content embedding', async () => {
      const embeddings = new OpenAIEmbeddings('test-key', 'text-embedding-3-small', 1536);

      const artworkDescriptions = [
        'This Renaissance painting depicts the Madonna and Child in a domestic interior.',
        'A vibrant abstract expressionist work featuring bold geometric forms.',
        'Bronze sculpture of a seated figure, created in the early 20th century.',
      ];

      const mockResponse = {
        data: artworkDescriptions.map((_, i) => ({
          embedding: new Array(1536).fill(0.1 * (i + 1)),
        })),
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      } as Response);

      const result = await embeddings.embed(artworkDescriptions);

      expect(result).toHaveLength(3);
      expect(result[0][0]).toBeCloseTo(0.1);
      expect(result[1][0]).toBeCloseTo(0.2);
      expect(result[2][0]).toBeCloseTo(0.3);
    });

    it('should handle concurrent embedding requests', async () => {
      const embeddings = new OpenAIEmbeddings('test-key', 'text-embedding-3-small', 1536);

      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () =>
            Promise.resolve({
              data: [{ embedding: new Array(1536).fill(0.1) }],
            }),
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: () =>
            Promise.resolve({
              data: [{ embedding: new Array(1536).fill(0.2) }],
            }),
        } as Response);

      const [result1, result2] = await Promise.all([
        embeddings.embed(['First text']),
        embeddings.embed(['Second text']),
      ]);

      expect(result1[0][0]).toBe(0.1);
      expect(result2[0][0]).toBe(0.2);
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });
  });

  describe('Error handling edge cases', () => {
    let embeddings: OpenAIEmbeddings;

    beforeEach(() => {
      embeddings = new OpenAIEmbeddings('test-key', 'text-embedding-3-small', 1536);
    });

    it('should handle timeout errors', async () => {
      mockFetch.mockImplementationOnce(
        () =>
          new Promise((_, reject) => setTimeout(() => reject(new Error('Request timeout')), 100))
      );

      await expect(embeddings.embed(['Test'])).rejects.toThrow('Request timeout');
    });

    it('should handle response parsing errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.reject(new Error('Invalid JSON')),
      } as Response);

      await expect(embeddings.embed(['Test'])).rejects.toThrow('Invalid JSON');
    });

    it('should handle partial batch failures', async () => {
      const texts = Array.from({ length: 100 }, (_, i) => `Text ${i}`);

      // First batch succeeds, second batch fails
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () =>
            Promise.resolve({
              data: Array.from({ length: 64 }, () => ({
                embedding: new Array(1536).fill(0.1),
              })),
            }),
        } as Response)
        .mockResolvedValueOnce({
          ok: false,
          status: 500,
          text: () => Promise.resolve('Internal server error'),
        } as Response);

      await expect(embeddings.embed(texts)).rejects.toThrow(
        'Embeddings failed: 500 Internal server error'
      );

      expect(mockFetch).toHaveBeenCalledTimes(2);
    });
  });
});
