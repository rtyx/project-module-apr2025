import { ProvenanceStatusesService } from '@/app/lib/services/provenance-statuses-service';
import { NextRequest } from 'next/server';
import { ProvenanceStatusesController } from './provenance-statuses-controller';

// Mock dependencies
jest.mock('@/app/lib/services/provenance-statuses-service');

describe('ProvenanceStatusesController', () => {
  const mockService = {
    getProvenanceStatusesWithCounts: jest.fn(),
  } as unknown as jest.Mocked<ProvenanceStatusesService>;

  let controller: ProvenanceStatusesController;

  const mockProvenanceStatuses = [
    { name: 'Provenance Research', count: 15 },
    { name: 'No Provenance Research', count: 8 },
    { name: 'Provenance Research Incomplete', count: 3 },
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
      expect(mockService.getProvenanceStatusesWithCounts).toHaveBeenCalledTimes(1);
    });

    it('should set cache headers on successful response', async () => {
      mockService.getProvenanceStatusesWithCounts.mockResolvedValue(mockProvenanceStatuses);

      const request = createMockRequest();
      const response = await controller.getProvenanceStatuses(request);

      expect(response.headers.get('Cache-Control')).toBe('public, max-age=3600, s-maxage=7200');
      expect(response.headers.get('ETag')).toMatch(/^resource-\d+$/);
    });

    it('should return empty array when no provenance statuses found', async () => {
      mockService.getProvenanceStatusesWithCounts.mockResolvedValue([]);

      const request = createMockRequest();
      const response = await controller.getProvenanceStatuses(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toEqual([]);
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

    it('should handle database connection errors', async () => {
      const connectionError = new Error('connection timeout');
      mockService.getProvenanceStatusesWithCounts.mockRejectedValue(connectionError);

      const request = createMockRequest();
      const response = await controller.getProvenanceStatuses(request);
      const responseData = await response.json();

      expect(response.status).toBe(503);
      expect(responseData.error).toBe('Database connection error');
      expect(responseData.message).toBe('Unable to connect to database. Please try again later.');
    });

    it('should handle database timeout errors', async () => {
      const timeoutError = new Error('timeout exceeded');
      mockService.getProvenanceStatusesWithCounts.mockRejectedValue(timeoutError);

      const request = createMockRequest();
      const response = await controller.getProvenanceStatuses(request);
      const responseData = await response.json();

      expect(response.status).toBe(408);
      expect(responseData.error).toBe('Database timeout');
      expect(responseData.message).toBe('Database query timed out. Please try again.');
    });

    it('should handle large datasets efficiently', async () => {
      const largeDataset = Array.from({ length: 100 }, (_, i) => ({
        name: `Status ${i}`,
        count: i,
      }));

      mockService.getProvenanceStatusesWithCounts.mockResolvedValue(largeDataset);

      const request = createMockRequest();
      const response = await controller.getProvenanceStatuses(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toHaveLength(100);
    });
  });

  describe('error handling consistency', () => {
    it('should use BaseController error handling for getProvenanceStatuses', async () => {
      const error = new Error('Test error');
      mockService.getProvenanceStatusesWithCounts.mockRejectedValue(error);

      const request = createMockRequest();
      const response = await controller.getProvenanceStatuses(request);

      // Verify it uses BaseController's handleServiceError
      expect(response.status).toBeGreaterThanOrEqual(400);
      const responseData = await response.json();
      expect(responseData).toHaveProperty('error');
    });
  });

  describe('response structure consistency', () => {
    it('should return consistent success response structure for getProvenanceStatuses', async () => {
      mockService.getProvenanceStatusesWithCounts.mockResolvedValue(mockProvenanceStatuses);

      const request = createMockRequest();
      const response = await controller.getProvenanceStatuses(request);
      const responseData = await response.json();

      expect(responseData).toHaveProperty('data');
      expect(responseData).not.toHaveProperty('error');
      expect(responseData.data).toEqual(mockProvenanceStatuses);
    });
  });
});
