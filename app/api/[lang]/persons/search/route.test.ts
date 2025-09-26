import { NextRequest } from 'next/server';

// Mock the controller to always return the same instance
jest.mock('@/app/lib/controllers/persons-controller', () => {
  const mockController = {
    searchPersons: jest.fn(),
  };

  return {
    PersonsController: jest.fn().mockImplementation(() => mockController),
    __mockController: mockController, // Export for test access
  };
});

// Import the route after mocking
import { GET } from '@/app/api/[lang]/persons/search/route';

describe('/api/[lang]/persons/search route', () => {
  // Get the mock controller instance
  const mockController = (
    jest.mocked(jest.requireMock('@/app/lib/controllers/persons-controller')) as any
  ).__mockController;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should call controller with correct parameters', async () => {
    const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
    mockController.searchPersons.mockResolvedValue(mockResponse);

    const request = new NextRequest('http://localhost:3000/api/en/persons/search?q=picasso');
    const result = await GET(request);

    expect(mockController.searchPersons).toHaveBeenCalledWith(request);
    expect(result).toBe(mockResponse);
  });

  it('should handle different search parameters', async () => {
    const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
    mockController.searchPersons.mockResolvedValue(mockResponse);

    const request = new NextRequest(
      'http://localhost:3000/api/en/persons/search?q=van+gogh&limit=20'
    );
    await GET(request);

    expect(mockController.searchPersons).toHaveBeenCalledWith(request);
  });

  it('should handle requests without search parameters', async () => {
    const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
    mockController.searchPersons.mockResolvedValue(mockResponse);

    const request = new NextRequest('http://localhost:3000/api/en/persons/search');
    await GET(request);

    expect(mockController.searchPersons).toHaveBeenCalledWith(request);
  });
});
