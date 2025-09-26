import { ProvenanceStatusesService } from '@/app/lib/services/provenance-statuses-service';
import { NextRequest } from 'next/server';
import { ProvenanceStatusesController } from './provenance-statuses-controller';

// Mock dependencies
jest.mock('@/app/lib/services/provenance-statuses-service');

describe('ProvenanceStatusesController', () => {
  const mockService = {
    getProvenanceStatusesWithCounts: jest.fn(),
    getProvenanceStatusById: jest.fn(),
  } as unknown as jest.Mocked<ProvenanceStatusesService>;

  let controller: ProvenanceStatusesController;

  const mockProvenanceStatuses = [
    { id: 'clear1', name: 'Clear', count: 25 },
    { id: 'unclear1', name: 'Unclear', count: 15 },
  ];

  const createMockRequest = (url = 'http://localhost:3000/api/en/provenance-statuses') => {
    return new NextRequest(url);
  };

  beforeEach(() => {
    controller = new ProvenanceStatusesController(mockService);
    jest.clearAllMocks();
  });

  describe('getProvenanceStatuses', () => {
    it('should return provenance statuses successfully', async () => {
      mockService.getProvenanceStatusesWithCounts.mockResolvedValue(mockProvenanceStatuses);

      const request = createMockRequest();
      const response = await controller.getProvenanceStatuses(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toEqual(mockProvenanceStatuses);
    });

    it('should handle service errors', async () => {
      const serviceError = new Error('Service failed');
      mockService.getProvenanceStatusesWithCounts.mockRejectedValue(serviceError);

      const request = createMockRequest();
      const response = await controller.getProvenanceStatuses(request);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Internal server error');
    });
  });
});
