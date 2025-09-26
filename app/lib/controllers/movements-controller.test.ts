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
  });
});
