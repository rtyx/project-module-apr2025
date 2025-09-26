import { CategoriesService } from '@/app/lib/services/categories-service';
import { NextRequest } from 'next/server';
import { CategoriesController } from './categories-controller';

// Mock dependencies
jest.mock('@/app/lib/services/categories-service');

describe('CategoriesController', () => {
  const mockService = {
    getCategoriesWithCounts: jest.fn(),
  } as unknown as jest.Mocked<CategoriesService>;

  let controller: CategoriesController;

  const mockCategories = [
    { id: 'cat1', name: 'Paintings', count: 50 },
    { id: 'cat2', name: 'Sculptures', count: 30 },
  ];

  const createMockRequest = (url = 'http://localhost:3000/api/en/categories') => {
    return new NextRequest(url);
  };

  beforeEach(() => {
    controller = new CategoriesController(mockService);
    jest.clearAllMocks();
  });

  describe('getCategories', () => {
    it('should return categories successfully', async () => {
      mockService.getCategoriesWithCounts.mockResolvedValue(mockCategories);

      const request = createMockRequest();
      const response = await controller.getCategories(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toEqual(mockCategories);
    });

    it('should handle service errors', async () => {
      const serviceError = new Error('Service failed');
      mockService.getCategoriesWithCounts.mockRejectedValue(serviceError);

      const request = createMockRequest();
      const response = await controller.getCategories(request);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Internal server error');
    });
  });
});
