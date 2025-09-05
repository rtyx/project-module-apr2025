import { GET } from '@/app/api/zetcom-images/[...params]/route';
import { NextRequest, NextResponse } from 'next/server';

// Mock the logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
  },
}));

// Mock global fetch
global.fetch = jest.fn();

describe('/api/zetcom-images/[...params] API Route', () => {
  const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      ZETCOM_USERNAME: 'test-user',
      ZETCOM_PASSWORD: 'test-password',
      ZETCOM_HOST: 'https://zetcom.example.com',
    };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  const createMockRequest = (
    url: string = 'http://localhost:3000/api/zetcom-images/test/image.jpg'
  ) => {
    return new NextRequest(url);
  };

  const createMockParams = (params: string[]) => {
    return { params: Promise.resolve({ params }) };
  };

  describe('Successful image proxy', () => {
    it('should proxy image successfully with default parameters', async () => {
      const imageBuffer = new ArrayBuffer(1024);
      const mockResponse = {
        ok: true,
        status: 200,
        arrayBuffer: jest.fn().mockResolvedValue(imageBuffer),
        headers: new Map([['content-type', 'image/jpeg']]),
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      const request = createMockRequest();
      const params = createMockParams(['test', 'image.jpg']);

      const response = await GET(request, params);

      expect(response).toBeInstanceOf(NextResponse);
      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Type')).toBe('image/jpeg');
      expect(response.headers.get('Cache-Control')).toBe(
        'public, max-age=3600'
      );
      expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://zetcom.example.com/test/image.jpg',
        expect.objectContaining({
          headers: {
            Authorization: expect.stringMatching(/^Basic /),
          },
        })
      );
    });

    it('should proxy image with query parameters', async () => {
      const imageBuffer = new ArrayBuffer(2048);
      const mockResponse = {
        ok: true,
        status: 200,
        arrayBuffer: jest.fn().mockResolvedValue(imageBuffer),
        headers: new Map([['content-type', 'image/png']]),
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      const request = createMockRequest(
        'http://localhost:3000/api/zetcom-images/gallery/thumb.png?size=large&quality=high'
      );
      const params = createMockParams(['gallery', 'thumb.png']);

      const response = await GET(request, params);

      expect(response).toBeInstanceOf(NextResponse);
      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Type')).toBe('image/png');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://zetcom.example.com/gallery/thumb.png?size=large&quality=high',
        expect.any(Object)
      );
    });

    it('should handle nested path parameters correctly', async () => {
      const imageBuffer = new ArrayBuffer(512);
      const mockResponse = {
        ok: true,
        status: 200,
        arrayBuffer: jest.fn().mockResolvedValue(imageBuffer),
        headers: new Map([['content-type', 'image/gif']]),
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      const request = createMockRequest();
      const params = createMockParams([
        'collections',
        '2023',
        'art',
        'painting.gif',
      ]);

      const response = await GET(request, params);

      expect(response.status).toBe(200);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://zetcom.example.com/collections/2023/art/painting.gif',
        expect.any(Object)
      );
    });

    it('should use default content-type when not provided by Zetcom', async () => {
      const imageBuffer = new ArrayBuffer(256);
      const mockResponse = {
        ok: true,
        status: 200,
        arrayBuffer: jest.fn().mockResolvedValue(imageBuffer),
        headers: new Map(),
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      const request = createMockRequest();
      const params = createMockParams(['default.jpg']);

      const response = await GET(request, params);

      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Type')).toBe('image/jpeg');
    });
  });

  describe('Environment configuration errors', () => {
    it('should return 500 when ZETCOM_USERNAME is missing', async () => {
      delete process.env.ZETCOM_USERNAME;

      const request = createMockRequest();
      const params = createMockParams(['test.jpg']);

      const response = await GET(request, params);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Zetcom credentials not configured' });
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should return 500 when ZETCOM_PASSWORD is missing', async () => {
      delete process.env.ZETCOM_PASSWORD;

      const request = createMockRequest();
      const params = createMockParams(['test.jpg']);

      const response = await GET(request, params);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Zetcom credentials not configured' });
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should return 500 when ZETCOM_HOST is missing', async () => {
      delete process.env.ZETCOM_HOST;

      const request = createMockRequest();
      const params = createMockParams(['test.jpg']);

      const response = await GET(request, params);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Zetcom credentials not configured' });
      expect(mockFetch).not.toHaveBeenCalled();
    });
  });

  describe('Zetcom API error handling', () => {
    it('should return 404 when Zetcom image not found', async () => {
      const mockResponse = {
        ok: false,
        status: 404,
        statusText: 'Not Found',
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      const request = createMockRequest();
      const params = createMockParams(['nonexistent.jpg']);

      const response = await GET(request, params);
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data).toEqual({
        error: 'Failed to fetch image: 404 Not Found',
      });
    });

    it('should return 401 when Zetcom authentication fails', async () => {
      const mockResponse = {
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      const request = createMockRequest();
      const params = createMockParams(['private.jpg']);

      const response = await GET(request, params);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data).toEqual({
        error: 'Failed to fetch image: 401 Unauthorized',
      });
    });

    it('should return 503 when Zetcom service unavailable', async () => {
      const mockResponse = {
        ok: false,
        status: 503,
        statusText: 'Service Unavailable',
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      const request = createMockRequest();
      const params = createMockParams(['service-down.jpg']);

      const response = await GET(request, params);
      const data = await response.json();

      expect(response.status).toBe(503);
      expect(data).toEqual({
        error: 'Failed to fetch image: 503 Service Unavailable',
      });
    });
  });

  describe('Network and unexpected errors', () => {
    it('should handle network errors gracefully', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const request = createMockRequest();
      const params = createMockParams(['network-fail.jpg']);

      const response = await GET(request, params);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Internal server error' });
    });

    it('should handle fetch timeout errors', async () => {
      mockFetch.mockRejectedValue(new Error('Request timeout'));

      const request = createMockRequest();
      const params = createMockParams(['timeout.jpg']);

      const response = await GET(request, params);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Internal server error' });
    });

    it('should handle arrayBuffer conversion errors', async () => {
      const mockResponse = {
        ok: true,
        status: 200,
        arrayBuffer: jest
          .fn()
          .mockRejectedValue(new Error('Buffer conversion failed')),
        headers: new Map([['content-type', 'image/jpeg']]),
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      const request = createMockRequest();
      const params = createMockParams(['corrupt.jpg']);

      const response = await GET(request, params);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Internal server error' });
    });
  });

  describe('Authentication header generation', () => {
    it('should create correct Basic Auth header', async () => {
      process.env.ZETCOM_USERNAME = 'testuser';
      process.env.ZETCOM_PASSWORD = 'testpass';

      const imageBuffer = new ArrayBuffer(1024);
      const mockResponse = {
        ok: true,
        status: 200,
        arrayBuffer: jest.fn().mockResolvedValue(imageBuffer),
        headers: new Map([['content-type', 'image/jpeg']]),
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      const request = createMockRequest();
      const params = createMockParams(['auth-test.jpg']);

      await GET(request, params);

      const expectedAuth = Buffer.from('testuser:testpass').toString('base64');
      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: {
            Authorization: `Basic ${expectedAuth}`,
          },
        })
      );
    });

    it('should handle special characters in credentials', async () => {
      process.env.ZETCOM_USERNAME = 'user@domain.com';
      process.env.ZETCOM_PASSWORD = 'p@ssw0rd!';

      const imageBuffer = new ArrayBuffer(1024);
      const mockResponse = {
        ok: true,
        status: 200,
        arrayBuffer: jest.fn().mockResolvedValue(imageBuffer),
        headers: new Map([['content-type', 'image/jpeg']]),
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      const request = createMockRequest();
      const params = createMockParams(['special-chars.jpg']);

      await GET(request, params);

      const expectedAuth = Buffer.from('user@domain.com:p@ssw0rd!').toString(
        'base64'
      );
      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: {
            Authorization: `Basic ${expectedAuth}`,
          },
        })
      );
    });
  });

  describe('Edge cases', () => {
    it('should handle empty path parameters', async () => {
      const request = createMockRequest();
      const params = createMockParams([]);

      const imageBuffer = new ArrayBuffer(1024);
      const mockResponse = {
        ok: true,
        status: 200,
        arrayBuffer: jest.fn().mockResolvedValue(imageBuffer),
        headers: new Map([['content-type', 'image/jpeg']]),
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      const response = await GET(request, params);

      expect(response.status).toBe(200);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://zetcom.example.com/',
        expect.any(Object)
      );
    });

    it('should handle single path parameter', async () => {
      const request = createMockRequest();
      const params = createMockParams(['image.jpg']);

      const imageBuffer = new ArrayBuffer(1024);
      const mockResponse = {
        ok: true,
        status: 200,
        arrayBuffer: jest.fn().mockResolvedValue(imageBuffer),
        headers: new Map([['content-type', 'image/jpeg']]),
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      const response = await GET(request, params);

      expect(response.status).toBe(200);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://zetcom.example.com/image.jpg',
        expect.any(Object)
      );
    });

    it('should handle URL encoding in path parameters', async () => {
      const request = createMockRequest();
      const params = createMockParams([
        'folder with spaces',
        'file%20name.jpg',
      ]);

      const imageBuffer = new ArrayBuffer(1024);
      const mockResponse = {
        ok: true,
        status: 200,
        arrayBuffer: jest.fn().mockResolvedValue(imageBuffer),
        headers: new Map([['content-type', 'image/jpeg']]),
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      const response = await GET(request, params);

      expect(response.status).toBe(200);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://zetcom.example.com/folder with spaces/file%20name.jpg',
        expect.any(Object)
      );
    });
  });
});
