import { NextRequest } from 'next/server';

// Mock the controller to always return the same instance
jest.mock('@/app/lib/controllers/artworks-controller', () => {
  const mockController = {
    getArtworkById: jest.fn(),
  };

  return {
    ArtworksController: jest.fn().mockImplementation(() => mockController),
    __mockController: mockController, // Export for test access
  };
});

// Import the route after mocking
import { GET } from '@/app/api/[lang]/artworks/[id]/route';

describe('/api/[lang]/artworks/[id]/route', () => {
  // Get the mock controller instance
  const mockController = (
    jest.mocked(jest.requireMock('@/app/lib/controllers/artworks-controller')) as any
  ).__mockController;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET', () => {
    const createMockRequest = (url = 'http://localhost:3000/api/en/artworks/123') => {
      return new NextRequest(url);
    };

    const createMockContext = (params: { id: string; lang: string }) => ({
      params: Promise.resolve(params),
    });

    it('should call controller with correct parameters', async () => {
      const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
      mockController.getArtworkById.mockResolvedValue(mockResponse);

      const request = createMockRequest();
      const response = await GET(request, createMockContext({ id: '123', lang: 'en' }));

      expect(mockController.getArtworkById).toHaveBeenCalledWith('123', 'en');
      expect(response).toBe(mockResponse);
    });

    it('should handle different languages', async () => {
      const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
      mockController.getArtworkById.mockResolvedValue(mockResponse);

      const request = createMockRequest('http://localhost:3000/api/de/artworks/456');
      await GET(request, createMockContext({ id: '456', lang: 'de' }));

      expect(mockController.getArtworkById).toHaveBeenCalledWith('456', 'de');
    });

    it('should handle different IDs', async () => {
      const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
      mockController.getArtworkById.mockResolvedValue(mockResponse);

      const request = createMockRequest();
      await GET(request, createMockContext({ id: '999', lang: 'en' }));

      expect(mockController.getArtworkById).toHaveBeenCalledWith('999', 'en');
    });
  });
});
