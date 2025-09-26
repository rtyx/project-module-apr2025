import { NextRequest } from 'next/server';

// Mock the controller to always return the same instance
jest.mock('@/app/lib/controllers/movements-controller', () => {
  const mockController = {
    getMovements: jest.fn(),
  };

  return {
    MovementsController: jest.fn().mockImplementation(() => mockController),
    __mockController: mockController, // Export for test access
  };
});

// Import the route after mocking
import { GET } from '@/app/api/[lang]/movements/route';

describe('/api/[lang]/movements route', () => {
  // Get the mock controller instance
  const mockController = (
    jest.mocked(jest.requireMock('@/app/lib/controllers/movements-controller')) as any
  ).__mockController;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET', () => {
    it('should call controller with correct parameters', async () => {
      const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
      mockController.getMovements.mockResolvedValue(mockResponse);

      const request = new NextRequest('http://localhost:3000/api/en/movements');
      const response = await GET(request);

      expect(mockController.getMovements).toHaveBeenCalledWith(request);
      expect(response).toBe(mockResponse);
    });

    it('should handle different languages', async () => {
      const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
      mockController.getMovements.mockResolvedValue(mockResponse);

      const germanRequest = new NextRequest('http://localhost:3000/api/de/movements');
      const response = await GET(germanRequest);

      expect(mockController.getMovements).toHaveBeenCalledWith(germanRequest);
      expect(response).toBe(mockResponse);
    });
  });
});
