import { NextRequest } from 'next/server';

// Mock the service and controller before importing the route
jest.mock('@/app/lib/services/provenance-statuses-service', () => ({
  ProvenanceStatusesService: jest.fn().mockImplementation(() => ({
    getProvenanceStatusesWithCounts: jest.fn().mockResolvedValue([
      { name: 'Unproblematic', count: 150 },
      { name: 'Problematic', count: 45 },
    ]),
  })),
}));

jest.mock('@/app/lib/controllers/provenance-statuses-controller', () => ({
  ProvenanceStatusesController: jest.fn().mockImplementation(() => ({
    getProvenanceStatuses: jest.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: [
            { name: 'Unproblematic', count: 150 },
            { name: 'Problematic', count: 45 },
          ],
        }),
        { status: 200 }
      )
    ),
  })),
}));

// Import the route after mocking
import { GET } from './route';

describe('/api/[lang]/provenance-statuses/route', () => {
  describe('GET', () => {
    const createMockRequest = (url = 'http://localhost:3000/api/en/provenance-statuses') => {
      return new NextRequest(url);
    };

    it('should return provenance statuses successfully', async () => {
      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toHaveLength(2);
      expect(responseData.data[0]).toEqual({
        name: 'Unproblematic',
        count: 150,
      });
    });

    it('should handle different request URLs', async () => {
      const request = createMockRequest('http://localhost:3000/api/de/provenance-statuses');
      const response = await GET(request);

      expect(response.status).toBe(200);
    });
  });
});
