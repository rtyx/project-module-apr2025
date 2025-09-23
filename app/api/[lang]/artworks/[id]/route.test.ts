import { GET } from '@/app/api/[lang]/artworks/[id]/route';
import { apiLogger } from '@/app/lib/logger';
import { ArtworkRepository } from '@/app/lib/repositories/artwork-repository';
import { NextRequest } from 'next/server';

// Mock ArtworkRepository
jest.mock('@/app/lib/repositories/artwork-repository', () => ({
  ArtworkRepository: jest.fn(),
}));

// Mock API logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

describe('/api/[lang]/artworks/[id]/route', () => {
  const MockedArtworkRepository = ArtworkRepository as jest.MockedClass<
    typeof ArtworkRepository
  >;
  const mockApiLogger = apiLogger as jest.Mocked<typeof apiLogger>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET', () => {
    const createMockRequest = (
      url = 'http://localhost:3000/api/en/artworks/123'
    ) => {
      return new NextRequest(url);
    };

    const createMockContext = (params: { id: string; lang: string }) => ({
      params: Promise.resolve(params),
    });

    const mockArtworkDocument = {
      _id: { $oid: '507f1f77bcf86cd799439011' },
      Id: 123,
      ObjTitleTxt: 'Test Artwork',
      ObjPersonRef: {
        Items: [{ ReferencedId: 456 }],
      },
      ObjDateTxt: '1920',
      ObjBriefDescriptionClb: 'A beautiful test artwork',
      ObjDimensionsTxt: '100 x 80 cm',
      ObjCategoryRef: { Items: [{ Name: 'Painting' }] },
    };

    const mockTransformedArtwork = {
      id: 123,
      title: 'Test Artwork',
      date: '1920',
      briefDescription: 'A beautiful test artwork',
      dimensions: '100 x 80 cm',
      persons: [{ id: 456, name: 'Test Artist' }],
      categories: ['Painting'],
      onView: true,
    };

    const createMockRepository = (result: any) => {
      const mockRepository = {
        findById: jest.fn().mockResolvedValue(result),
      };
      MockedArtworkRepository.mockImplementation(() => mockRepository as any);
      return mockRepository;
    };

    it('should return artwork successfully in English', async () => {
      const mockRepository = createMockRepository({
        artwork: mockTransformedArtwork,
        found: true,
      });

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toEqual(mockTransformedArtwork);

      // Verify repository was called with correct parameters
      expect(mockRepository.findById).toHaveBeenCalledWith({
        id: 123,
        lang: 'en',
      });
    });

    it('should return artwork successfully in German', async () => {
      const mockRepository = createMockRepository({
        artwork: mockTransformedArtwork,
        found: true,
      });

      const request = createMockRequest(
        'http://localhost:3000/api/de/artworks/123'
      );
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'de' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(mockRepository.findById).toHaveBeenCalledWith({
        id: 123,
        lang: 'de',
      });
    });

    it('should handle artwork not found', async () => {
      const mockRepository = createMockRepository({
        artwork: null,
        found: false,
      });

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '999', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(404);
      expect(responseData.success).toBe(false);
      expect(responseData.error).toBe('Artwork not found');
      expect(responseData.message).toBe(
        'Artwork with ID 999 does not exist in the database'
      );
    });

    it('should handle missing ID parameter', async () => {
      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Artwork ID is required');
    });

    it('should handle transformation error', async () => {
      const transformationError = new Error('Transformation failed');
      const mockRepository = {
        findById: jest.fn().mockRejectedValue(transformationError),
      };
      MockedArtworkRepository.mockImplementation(() => mockRepository as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.success).toBe(false);
      expect(responseData.error).toBe('Internal server error');
      expect(responseData.message).toBe(
        'An unexpected error occurred while fetching the artwork.'
      );

      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: transformationError, artworkId: '123' },
        'Error fetching artwork from repository'
      );
    });

    it('should handle MongoDB connection error', async () => {
      const connectionError = new Error('MongoDB connection failed');
      const mockRepository = {
        findById: jest.fn().mockRejectedValue(connectionError),
      };
      MockedArtworkRepository.mockImplementation(() => mockRepository as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(503);
      expect(responseData.success).toBe(false);
      expect(responseData.error).toBe('Database connection error');
      expect(responseData.message).toBe(
        'Unable to connect to the database. Please try again later.'
      );

      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: connectionError, artworkId: '123' },
        'Error fetching artwork from repository'
      );
    });

    it('should handle specific connection errors', async () => {
      const connectionError = new Error('connection timeout');
      const mockRepository = {
        findById: jest.fn().mockRejectedValue(connectionError),
      };
      MockedArtworkRepository.mockImplementation(() => mockRepository as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(503);
      expect(responseData.success).toBe(false);
      expect(responseData.error).toBe('Database connection error');
      expect(responseData.message).toBe(
        'Unable to connect to the database. Please try again later.'
      );
    });

    it('should handle specific timeout errors', async () => {
      const timeoutError = new Error('timeout exceeded');
      const mockRepository = {
        findById: jest.fn().mockRejectedValue(timeoutError),
      };
      MockedArtworkRepository.mockImplementation(() => mockRepository as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(408);
      expect(responseData.success).toBe(false);
      expect(responseData.error).toBe('Database timeout');
      expect(responseData.message).toBe(
        'Database query timed out. Please try again.'
      );
    });

    it('should handle numeric artwork ID correctly', async () => {
      const mockRepository = createMockRepository({
        artwork: mockTransformedArtwork,
        found: true,
      });

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '42', lang: 'en' })
      );

      expect(response.status).toBe(200);
      expect(mockRepository.findById).toHaveBeenCalledWith({
        id: 42, // Should be parsed as number
        lang: 'en',
      });
    });

    it('should handle repository query error', async () => {
      const queryError = new Error('Invalid query');
      const mockRepository = {
        findById: jest.fn().mockRejectedValue(queryError),
      };
      MockedArtworkRepository.mockImplementation(() => mockRepository as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.success).toBe(false);
      expect(responseData.error).toBe('Internal server error');
      expect(responseData.message).toBe(
        'An unexpected error occurred while fetching the artwork.'
      );

      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: queryError, artworkId: '123' },
        'Error fetching artwork from repository'
      );
    });

    it('should handle non-Error repository failures', async () => {
      const nonErrorException = 'Repository service unavailable';
      const mockRepository = {
        findById: jest.fn().mockRejectedValue(nonErrorException),
      };
      MockedArtworkRepository.mockImplementation(() => mockRepository as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.success).toBe(false);
      expect(responseData.error).toBe('Internal server error');
      expect(responseData.message).toBe(
        'An unexpected error occurred while fetching the artwork.'
      );
    });

    it('should handle zero ID correctly', async () => {
      const mockRepository = createMockRepository({
        artwork: mockTransformedArtwork,
        found: true,
      });

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '0', lang: 'en' })
      );

      expect(response.status).toBe(200);
      expect(mockRepository.findById).toHaveBeenCalledWith({
        id: 0,
        lang: 'en',
      });
    });

    it('should handle invalid ID format', async () => {
      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: 'invalid', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Invalid artwork ID format');
    });
  });
});
