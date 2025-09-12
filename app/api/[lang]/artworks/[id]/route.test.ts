import { GET } from '@/app/api/[lang]/artworks/[id]/route';
import { apiLogger } from '@/app/lib/logger';
import { transformArtwork } from '@/app/lib/mappers/artwork-mapper';
import { getCollection } from '@/ingest/mongodb/config';
import { NextRequest } from 'next/server';

// Mock MongoDB connection
jest.mock('@/ingest/mongodb/config', () => ({
  getCollection: jest.fn(),
}));

// Mock artwork mapper
jest.mock('@/app/lib/mappers/artwork-mapper', () => ({
  transformArtwork: jest.fn(),
}));

// Mock API logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

describe('/api/[lang]/artworks/[id]/route', () => {
  const mockGetCollection = getCollection as jest.MockedFunction<
    typeof getCollection
  >;
  const mockTransformArtwork = transformArtwork as jest.MockedFunction<
    typeof transformArtwork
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

    const createMockCollection = (document: any) => ({
      findOne: jest.fn().mockResolvedValue(document),
    });

    it('should return artwork successfully in English', async () => {
      const mockCollection = createMockCollection(mockArtworkDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toEqual(mockTransformedArtwork);

      // Verify MongoDB query
      expect(mockCollection.findOne).toHaveBeenCalledWith({
        Id: 123,
      });

      // Verify transformation was called with correct parameters
      expect(mockTransformArtwork).toHaveBeenCalledWith(
        expect.objectContaining({
          ...mockArtworkDocument,
          _id: expect.any(Object),
        }),
        'en'
      );
    });

    it('should return artwork successfully in German', async () => {
      const mockCollection = createMockCollection(mockArtworkDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork);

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
      expect(mockTransformArtwork).toHaveBeenCalledWith(
        expect.any(Object),
        'de'
      );
    });

    it('should handle artwork not found', async () => {
      const mockCollection = createMockCollection(null);
      mockGetCollection.mockResolvedValue(mockCollection as any);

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
      const mockCollection = createMockCollection(mockArtworkDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const transformationError = new Error('Transformation failed');
      mockTransformArtwork.mockImplementation(() => {
        throw transformationError;
      });

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.success).toBe(false);
      expect(responseData.error).toBe('Data transformation failed');
      expect(responseData.message).toBe('Transformation failed');
      expect(responseData.artworkId).toBe('123');

      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: transformationError, artworkId: '123' },
        'Error transforming artwork data'
      );
    });

    it('should handle MongoDB connection error', async () => {
      const connectionError = new Error('MongoDB connection failed');
      mockGetCollection.mockRejectedValue(connectionError);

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
        'Error fetching artwork from MongoDB'
      );
    });

    it('should handle specific connection errors', async () => {
      const connectionError = new Error('Unable to connect to database');
      connectionError.message = 'connection timeout';
      mockGetCollection.mockRejectedValue(connectionError);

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
      const timeoutError = new Error('Query timeout exceeded');
      timeoutError.message = 'timeout exceeded';
      mockGetCollection.mockRejectedValue(timeoutError);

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
      const mockCollection = createMockCollection(mockArtworkDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '42', lang: 'en' })
      );

      expect(response.status).toBe(200);
      expect(mockCollection.findOne).toHaveBeenCalledWith({
        Id: 42, // Should be parsed as number
      });
    });

    it('should handle artwork without _id field', async () => {
      const artworkWithoutId = {
        ...mockArtworkDocument,
        _id: null,
      };

      const mockCollection = createMockCollection(artworkWithoutId);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );

      expect(response.status).toBe(200);
      expect(mockTransformArtwork).toHaveBeenCalledWith(
        expect.objectContaining({
          _id: undefined,
        }),
        'en'
      );
    });

    it('should handle MongoDB query error', async () => {
      const queryError = new Error('Invalid query');
      const mockCollection = {
        findOne: jest.fn().mockRejectedValue(queryError),
      };
      mockGetCollection.mockResolvedValue(mockCollection as any);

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
        'Error fetching artwork from MongoDB'
      );
    });

    it('should handle non-Error transformation failures', async () => {
      const mockCollection = createMockCollection(mockArtworkDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      mockTransformArtwork.mockImplementation(() => {
        throw 'String error'; // Non-Error object
      });

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.success).toBe(false);
      expect(responseData.error).toBe('Data transformation failed');
      expect(responseData.message).toBe('Unknown transformation error');
    });

    it('should use correct MongoDB collection', async () => {
      const mockCollection = createMockCollection(mockArtworkDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork);

      const request = createMockRequest();
      await GET(request, createMockContext({ id: '123', lang: 'en' }));

      expect(mockGetCollection).toHaveBeenCalledWith('artworks');
    });

    it('should handle zero ID correctly', async () => {
      const artworkWithZeroId = {
        ...mockArtworkDocument,
        Id: 0,
      };

      const mockCollection = createMockCollection(artworkWithZeroId);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '0', lang: 'en' })
      );

      expect(response.status).toBe(200);
      expect(mockCollection.findOne).toHaveBeenCalledWith({
        Id: 0,
      });
    });

    it('should convert ObjectId toString for transformation', async () => {
      const mockObjectId = {
        toString: jest.fn().mockReturnValue('507f1f77bcf86cd799439011'),
      };

      const artworkWithObjectId = {
        ...mockArtworkDocument,
        _id: mockObjectId,
      };

      const mockCollection = createMockCollection(artworkWithObjectId);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );

      expect(response.status).toBe(200);
      expect(mockObjectId.toString).toHaveBeenCalled();
      expect(mockTransformArtwork).toHaveBeenCalledWith(
        expect.objectContaining({
          _id: { $oid: '507f1f77bcf86cd799439011' },
        }),
        'en'
      );
    });

    it('should handle complex artwork document structure', async () => {
      const complexArtworkDocument = {
        ...mockArtworkDocument,
        ObjPersonRef: {
          Items: [
            { ReferencedId: 456, Name: 'Primary Artist' },
            { ReferencedId: 789, Name: 'Secondary Artist' },
          ],
        },
        ObjCategoryRef: {
          Items: [{ Name: 'Painting' }, { Name: 'Contemporary Art' }],
        },
        ObjMultimediaRef: {
          Items: [
            { Url: 'https://example.com/image1.jpg' },
            { Url: 'https://example.com/image2.jpg' },
          ],
        },
      };

      const mockCollection = createMockCollection(complexArtworkDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );

      expect(response.status).toBe(200);
      expect(mockTransformArtwork).toHaveBeenCalledWith(
        expect.objectContaining({
          ...complexArtworkDocument,
          _id: expect.any(Object),
        }),
        'en'
      );
    });

    it('should handle non-Error database exceptions', async () => {
      const nonErrorException = 'Database service unavailable';
      const mockCollection = {
        findOne: jest.fn().mockRejectedValue(nonErrorException),
      };
      mockGetCollection.mockResolvedValue(mockCollection as any);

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
  });
});
