import { MovementsService } from '@/app/lib/services/movements-service';
import { NextRequest } from 'next/server';
import { MovementsController } from './movements-controller';

// Mock dependencies
jest.mock('@/app/lib/services/movements-service');

describe('MovementsController', () => {
  const mockService = {
    getMovementsWithCounts: jest.fn(),
    getMovementById: jest.fn(),
  } as unknown as jest.Mocked<MovementsService>;

  let controller: MovementsController;

  const mockMovements = [
    { id: 'cub1', name: 'Kubismus', count: 25 },
    { id: 'imp1', name: 'Impressionismus', count: 15 },
  ];

  const createMockRequest = (url = 'http://localhost:3000/api/en/movements') => {
    return new NextRequest(url);
  };

  beforeEach(() => {
    controller = new MovementsController(mockService);
    jest.clearAllMocks();
  });

  describe('getMovements', () => {
    it('should return movements successfully', async () => {
      mockService.getMovementsWithCounts.mockResolvedValue(mockMovements);

      const request = createMockRequest();
      const response = await controller.getMovements(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toEqual(mockMovements);
      expect(mockService.getMovementsWithCounts).toHaveBeenCalledTimes(1);
    });

    it('should set cache headers on successful response', async () => {
      mockService.getMovementsWithCounts.mockResolvedValue(mockMovements);

      const request = createMockRequest();
      const response = await controller.getMovements(request);

      expect(response.headers.get('Cache-Control')).toBe('public, max-age=3600, s-maxage=7200');
      expect(response.headers.get('ETag')).toMatch(/^resource-\d+$/);
    });

    it('should return empty array when no movements found', async () => {
      mockService.getMovementsWithCounts.mockResolvedValue([]);

      const request = createMockRequest();
      const response = await controller.getMovements(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toEqual([]);
    });

    it('should handle service errors', async () => {
      const serviceError = new Error('Service failed');
      mockService.getMovementsWithCounts.mockRejectedValue(serviceError);

      const request = createMockRequest();
      const response = await controller.getMovements(request);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Internal server error');
    });

    it('should handle database connection errors', async () => {
      const connectionError = new Error('connection timeout');
      mockService.getMovementsWithCounts.mockRejectedValue(connectionError);

      const request = createMockRequest();
      const response = await controller.getMovements(request);
      const responseData = await response.json();

      expect(response.status).toBe(503);
      expect(responseData.error).toBe('Database connection error');
      expect(responseData.message).toBe('Unable to connect to database. Please try again later.');
    });

    it('should handle database timeout errors', async () => {
      const timeoutError = new Error('timeout exceeded');
      mockService.getMovementsWithCounts.mockRejectedValue(timeoutError);

      const request = createMockRequest();
      const response = await controller.getMovements(request);
      const responseData = await response.json();

      expect(response.status).toBe(408);
      expect(responseData.error).toBe('Database timeout');
      expect(responseData.message).toBe('Database query timed out. Please try again.');
    });

    it('should handle large datasets efficiently', async () => {
      const largeDataset = Array.from({ length: 100 }, (_, i) => ({
        id: `mov${i}`,
        name: `Movement ${i}`,
        count: i,
      }));

      mockService.getMovementsWithCounts.mockResolvedValue(largeDataset);

      const request = createMockRequest();
      const response = await controller.getMovements(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toHaveLength(100);
    });
  });

  describe('error handling consistency', () => {
    it('should use BaseController error handling for getMovements', async () => {
      const error = new Error('Test error');
      mockService.getMovementsWithCounts.mockRejectedValue(error);

      const request = createMockRequest();
      const response = await controller.getMovements(request);

      // Verify it uses BaseController's handleServiceError
      expect(response.status).toBeGreaterThanOrEqual(400);
      const responseData = await response.json();
      expect(responseData).toHaveProperty('error');
    });
  });

  describe('response structure consistency', () => {
    it('should return consistent success response structure for getMovements', async () => {
      mockService.getMovementsWithCounts.mockResolvedValue(mockMovements);

      const request = createMockRequest();
      const response = await controller.getMovements(request);
      const responseData = await response.json();

      expect(responseData).toHaveProperty('data');
      expect(responseData).not.toHaveProperty('error');
      expect(responseData.data).toEqual(mockMovements);
    });
  });
});
