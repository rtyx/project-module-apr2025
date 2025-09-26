import { NextRequest } from 'next/server';

// Mock the controller to always return the same instance
jest.mock('@/app/lib/controllers/categories-controller', () => {
  const mockController = {
    getCategories: jest.fn(),
  };

  return {
    CategoriesController: jest.fn().mockImplementation(() => mockController),
    __mockController: mockController, // Export for test access
  };
});

// Import the route after mocking
import { GET } from '@/app/api/[lang]/categories/route';

describe('/api/[lang]/categories', () => {
  // Get the mock controller instance
  const mockController = (
    jest.mocked(jest.requireMock('@/app/lib/controllers/categories-controller')) as any
  ).__mockController;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET', () => {
    it('should call controller with correct parameters', async () => {
      const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
      mockController.getCategories.mockResolvedValue(mockResponse);

      const request = new NextRequest('http://localhost:3000/api/en/categories');
      const response = await GET(request);

      expect(mockController.getCategories).toHaveBeenCalledWith(request);
      expect(response).toBe(mockResponse);
    });

    it('should handle different request URLs', async () => {
      const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
      mockController.getCategories.mockResolvedValue(mockResponse);

      const request = new NextRequest('http://localhost:3000/api/de/categories');
      await GET(request);

      expect(mockController.getCategories).toHaveBeenCalledWith(request);
    });
  });
});
