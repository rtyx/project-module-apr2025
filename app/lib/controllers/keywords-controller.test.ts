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
  });
});
