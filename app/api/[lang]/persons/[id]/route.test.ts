import { NextRequest } from 'next/server';

// Mock the controller to always return the same instance
jest.mock('@/app/lib/controllers/persons-controller', () => {
  const mockController = {
    getPersonById: jest.fn(),
  };

  return {
    PersonsController: jest.fn().mockImplementation(() => mockController),
    __mockController: mockController, // Export for test access
  };
});

// Import the route after mocking
import { GET } from '@/app/api/[lang]/persons/[id]/route';

describe('/api/[lang]/persons/[id] route', () => {
  // Get the mock controller instance
  const mockController = (
    jest.mocked(jest.requireMock('@/app/lib/controllers/persons-controller')) as any
  ).__mockController;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createMockContext = (params: { id: string; lang: string }) => ({
    params: Promise.resolve(params),
  });

  it('should call controller with correct parameters', async () => {
    const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
    mockController.getPersonById.mockResolvedValue(mockResponse);

    const request = new NextRequest('http://localhost:3000/api/en/persons/123');
    const context = createMockContext({ id: '123', lang: 'en' });
    const result = await GET(request, context);

    expect(mockController.getPersonById).toHaveBeenCalledWith(request, '123', 'en');
    expect(result).toBe(mockResponse);
  });

  it('should handle different languages', async () => {
    const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
    mockController.getPersonById.mockResolvedValue(mockResponse);

    const request = new NextRequest('http://localhost:3000/api/de/persons/456');
    const context = createMockContext({ id: '456', lang: 'de' });
    await GET(request, context);

    expect(mockController.getPersonById).toHaveBeenCalledWith(request, '456', 'de');
  });

  it('should handle different person IDs', async () => {
    const mockResponse = new Response(JSON.stringify({ success: true }), { status: 200 });
    mockController.getPersonById.mockResolvedValue(mockResponse);

    const request = new NextRequest('http://localhost:3000/api/en/persons/789');
    const context = createMockContext({ id: '789', lang: 'en' });
    await GET(request, context);

    expect(mockController.getPersonById).toHaveBeenCalledWith(request, '789', 'en');
  });
});
