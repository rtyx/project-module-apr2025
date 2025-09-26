import { NextRequest } from 'next/server';

// Mock the controller to always return the same instance
jest.mock('@/app/lib/controllers/keywords-controller', () => {
  const mockController = {
    getKeywords: jest.fn(),
  };

  return {
    KeywordsController: jest.fn().mockImplementation(() => mockController),
    __mockController: mockController, // Export for test access
  };
});

// Import the route after mocking
import { GET } from '@/app/api/[lang]/keywords/route';

describe('/api/[lang]/keywords route', () => {
  // Get the mock controller instance
  const mockController = (
    jest.mocked(jest.requireMock('@/app/lib/controllers/keywords-controller')) as any
  ).__mockController;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should call controller with correct parameters', async () => {
    const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
    mockController.getKeywords.mockResolvedValue(mockResponse);

    const request = new NextRequest('http://localhost:3000/api/en/keywords');
    const result = await GET(request);

    expect(mockController.getKeywords).toHaveBeenCalledWith(request);
    expect(result).toBe(mockResponse);
  });

  it('should handle different request URLs', async () => {
    const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
    mockController.getKeywords.mockResolvedValue(mockResponse);

    const request = new NextRequest('http://localhost:3000/api/de/keywords');
    await GET(request);

    expect(mockController.getKeywords).toHaveBeenCalledWith(request);
  });
});
