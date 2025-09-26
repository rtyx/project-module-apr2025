import { KeywordsService } from '@/app/lib/services/keywords-service';
import { NextRequest } from 'next/server';
import { KeywordsController } from './keywords-controller';

// Mock dependencies
jest.mock('@/app/lib/services/keywords-service');

describe('KeywordsController', () => {
  const mockService = {
    getKeywordsWithCounts: jest.fn(),
    getKeywordById: jest.fn(),
  } as unknown as jest.Mocked<KeywordsService>;

  let controller: KeywordsController;

  const mockKeywords = [
    { id: 'port1', name: 'Porträt', count: 25 },
    { id: 'land1', name: 'Landschaft', count: 15 },
  ];

  const createMockRequest = (url = 'http://localhost:3000/api/en/keywords') => {
    return new NextRequest(url);
  };

  beforeEach(() => {
    controller = new KeywordsController(mockService);
    jest.clearAllMocks();
  });

  describe('getKeywords', () => {
    it('should return keywords successfully', async () => {
      mockService.getKeywordsWithCounts.mockResolvedValue(mockKeywords);

      const request = createMockRequest();
      const response = await controller.getKeywords(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toEqual(mockKeywords);
      expect(mockService.getKeywordsWithCounts).toHaveBeenCalledTimes(1);
    });

    it('should set cache headers on successful response', async () => {
      mockService.getKeywordsWithCounts.mockResolvedValue(mockKeywords);

      const request = createMockRequest();
      const response = await controller.getKeywords(request);

      expect(response.headers.get('Cache-Control')).toBe('public, max-age=3600, s-maxage=7200');
      expect(response.headers.get('ETag')).toMatch(/^resource-\d+$/);
    });

    it('should return empty array when no keywords found', async () => {
      mockService.getKeywordsWithCounts.mockResolvedValue([]);

      const request = createMockRequest();
      const response = await controller.getKeywords(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toEqual([]);
    });

    it('should handle service errors', async () => {
      const serviceError = new Error('Service failed');
      mockService.getKeywordsWithCounts.mockRejectedValue(serviceError);

      const request = createMockRequest();
      const response = await controller.getKeywords(request);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Internal server error');
    });

    it('should handle database connection errors', async () => {
      const connectionError = new Error('connection timeout');
      mockService.getKeywordsWithCounts.mockRejectedValue(connectionError);

      const request = createMockRequest();
      const response = await controller.getKeywords(request);
      const responseData = await response.json();

      expect(response.status).toBe(503);
      expect(responseData.error).toBe('Database connection error');
      expect(responseData.message).toBe('Unable to connect to database. Please try again later.');
    });

    it('should handle database timeout errors', async () => {
      const timeoutError = new Error('timeout exceeded');
      mockService.getKeywordsWithCounts.mockRejectedValue(timeoutError);

      const request = createMockRequest();
      const response = await controller.getKeywords(request);
      const responseData = await response.json();

      expect(response.status).toBe(408);
      expect(responseData.error).toBe('Database timeout');
      expect(responseData.message).toBe('Database query timed out. Please try again.');
    });

    it('should handle large datasets efficiently', async () => {
      const largeDataset = Array.from({ length: 100 }, (_, i) => ({
        id: `key${i}`,
        name: `Keyword ${i}`,
        count: i,
      }));

      mockService.getKeywordsWithCounts.mockResolvedValue(largeDataset);

      const request = createMockRequest();
      const response = await controller.getKeywords(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toHaveLength(100);
    });
  });

  describe('error handling consistency', () => {
    it('should use BaseController error handling for getKeywords', async () => {
      const error = new Error('Test error');
      mockService.getKeywordsWithCounts.mockRejectedValue(error);

      const request = createMockRequest();
      const response = await controller.getKeywords(request);

      // Verify it uses BaseController's handleServiceError
      expect(response.status).toBeGreaterThanOrEqual(400);
      const responseData = await response.json();
      expect(responseData).toHaveProperty('error');
    });
  });

  describe('response structure consistency', () => {
    it('should return consistent success response structure for getKeywords', async () => {
      mockService.getKeywordsWithCounts.mockResolvedValue(mockKeywords);

      const request = createMockRequest();
      const response = await controller.getKeywords(request);
      const responseData = await response.json();

      expect(responseData).toHaveProperty('data');
      expect(responseData).not.toHaveProperty('error');
      expect(responseData.data).toEqual(mockKeywords);
    });
  });

  describe('caching behavior', () => {
    it('should set appropriate cache headers for keywords list', async () => {
      mockService.getKeywordsWithCounts.mockResolvedValue(mockKeywords);

      const request = createMockRequest();
      const response = await controller.getKeywords(request);

      // Verify standard cache headers from BaseController
      const cacheControl = response.headers.get('Cache-Control');
      const etag = response.headers.get('ETag');

      expect(cacheControl).toBe('public, max-age=3600, s-maxage=7200');
      expect(etag).toBeTruthy();
      expect(etag).toMatch(/^resource-\d+$/);
    });
  });
});
