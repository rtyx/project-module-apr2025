import { NextRequest } from 'next/server';

// Mock the controller to always return the same instance
jest.mock('@/app/lib/controllers/artworks-controller', () => {
  const mockController = {
    searchArtworks: jest.fn(),
  };

  return {
    ArtworksController: jest.fn().mockImplementation(() => mockController),
    __mockController: mockController, // Export for test access
  };
});

// Import the route after mocking
import { GET } from '@/app/api/[lang]/artworks/route';

describe('/api/[lang]/artworks route', () => {
  // Get the mock controller instance
  const mockController = (
    jest.mocked(jest.requireMock('@/app/lib/controllers/artworks-controller')) as any
  ).__mockController;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createMockRequest = (url = 'http://localhost:3000/api/en/artworks?q=picasso') => {
    return new NextRequest(url);
  };

  const createMockContext = (params: { lang: string }) => ({
    params: Promise.resolve(params),
  });

  it('should call controller with correct parameters', async () => {
    const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
    mockController.searchArtworks.mockResolvedValue(mockResponse);

    const request = createMockRequest();
    const result = await GET(request, createMockContext({ lang: 'en' }));

    expect(mockController.searchArtworks).toHaveBeenCalledWith(request, 'en');
    expect(result).toBe(mockResponse);
  });

  it('should handle different languages', async () => {
    const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
    mockController.searchArtworks.mockResolvedValue(mockResponse);

    const request = createMockRequest('http://localhost:3000/api/de/artworks?q=test');
    await GET(request, createMockContext({ lang: 'de' }));

    expect(mockController.searchArtworks).toHaveBeenCalledWith(request, 'de');
  });

  it('should handle different search parameters', async () => {
    const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
    mockController.searchArtworks.mockResolvedValue(mockResponse);

    const request = createMockRequest(
      'http://localhost:3000/api/en/artworks?q=landscape&page=2&pageSize=50&dateFrom=1800&dateTo=1900&withImages=true'
    );
    await GET(request, createMockContext({ lang: 'en' }));

    expect(mockController.searchArtworks).toHaveBeenCalledWith(request, 'en');
  });
});
