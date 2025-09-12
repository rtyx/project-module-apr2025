import { GET } from '@/app/api/[lang]/artworks/by-ids/route';
import { apiLogger } from '@/app/lib/logger';
import { transformArtwork } from '@/app/lib/mappers/artwork-mapper';
import { getCollection } from '@/ingest/mongodb/config';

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

describe('/api/[lang]/artworks/by-ids/route', () => {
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
    const createMockRequest = (searchParams: Record<string, string> = {}) => {
      const url = new URL('http://localhost:3000/api/en/artworks/by-ids');
      Object.entries(searchParams).forEach(([key, value]) => {
        url.searchParams.set(key, value);
      });
      return new Request(url.toString());
    };

    const createMockContext = (params: { lang: string }) => ({
      params: Promise.resolve(params),
    });

    const mockArtworkDocument1 = {
      _id: { $oid: '507f1f77bcf86cd799439011' },
      Id: 123,
      ObjTitleTxt: 'First Artwork',
      ObjDateTxt: '1920',
      ObjBriefDescriptionClb: 'First test artwork',
    };

    const mockArtworkDocument2 = {
      _id: { $oid: '507f1f77bcf86cd799439012' },
      Id: 456,
      ObjTitleTxt: 'Second Artwork',
      ObjDateTxt: '1925',
      ObjBriefDescriptionClb: 'Second test artwork',
    };

    const mockTransformedArtwork1 = {
      id: 123,
      title: 'First Artwork',
      date: '1920',
      briefDescription: 'First test artwork',
    };

    const mockTransformedArtwork2 = {
      id: 456,
      title: 'Second Artwork',
      date: '1925',
      briefDescription: 'Second test artwork',
    };

    const createMockCollection = (documents: any[]) => ({
      find: jest.fn().mockReturnValue({
        toArray: jest.fn().mockResolvedValue(documents),
      }),
    });

    it('should return artworks successfully for valid IDs in English', async () => {
      const mockCollection = createMockCollection([
        mockArtworkDocument1,
        mockArtworkDocument2,
      ]);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork
        .mockReturnValueOnce(mockTransformedArtwork1)
        .mockReturnValueOnce(mockTransformedArtwork2);

      const request = createMockRequest({ ids: '123,456' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(2);
      expect(responseData.artworks[0]).toEqual(mockTransformedArtwork1);
      expect(responseData.artworks[1]).toEqual(mockTransformedArtwork2);
      expect(responseData.total).toBe(2);

      // Verify MongoDB query
      expect(mockCollection.find).toHaveBeenCalledWith({
        Id: { $in: [123, 456] },
      });

      // Verify transformations were called
      expect(mockTransformArtwork).toHaveBeenCalledTimes(2);
      expect(mockTransformArtwork).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({
          ...mockArtworkDocument1,
          _id: expect.any(Object),
        }),
        'en'
      );
      expect(mockTransformArtwork).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          ...mockArtworkDocument2,
          _id: expect.any(Object),
        }),
        'en'
      );
    });

    it('should return artworks successfully in German', async () => {
      const mockCollection = createMockCollection([mockArtworkDocument1]);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork1);

      const request = createMockRequest({ ids: '123' });
      const response = await GET(request, createMockContext({ lang: 'de' }));

      expect(response.status).toBe(200);
      expect(mockTransformArtwork).toHaveBeenCalledWith(
        expect.any(Object),
        'de'
      );
    });

    it('should handle invalid language parameter', async () => {
      const request = createMockRequest({ ids: '123' });
      const response = await GET(request, createMockContext({ lang: 'fr' }));
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Invalid language parameter');
      expect(responseData.message).toBe('Language must be "de" or "en"');
    });

    it('should handle missing ids parameter', async () => {
      const request = createMockRequest();
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('No artwork IDs provided');
      expect(responseData.message).toBe('The ids parameter is required');
    });

    it('should handle empty ids parameter', async () => {
      const request = createMockRequest({ ids: '' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('No artwork IDs provided');
    });

    it('should handle single artwork ID', async () => {
      const mockCollection = createMockCollection([mockArtworkDocument1]);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork1);

      const request = createMockRequest({ ids: '123' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(1);
      expect(responseData.total).toBe(1);
    });

    it('should handle multiple artwork IDs with whitespace', async () => {
      const mockCollection = createMockCollection([
        mockArtworkDocument1,
        mockArtworkDocument2,
      ]);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork
        .mockReturnValueOnce(mockTransformedArtwork1)
        .mockReturnValueOnce(mockTransformedArtwork2);

      const request = createMockRequest({ ids: ' 123 , 456 , ' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(2);
      expect(mockCollection.find).toHaveBeenCalledWith({
        Id: { $in: [123, 456] },
      });
    });

    it('should filter out invalid IDs', async () => {
      const mockCollection = createMockCollection([mockArtworkDocument1]);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork1);

      const request = createMockRequest({ ids: '123,invalid,456,abc,789' });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      expect(mockCollection.find).toHaveBeenCalledWith({
        Id: { $in: [123, 456, 789] }, // Only valid numeric IDs
      });
    });

    it('should handle all invalid IDs', async () => {
      const request = createMockRequest({ ids: 'invalid,abc,xyz' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(0);
      expect(responseData.total).toBe(0);
    });

    it('should handle artwork not found in database', async () => {
      const mockCollection = createMockCollection([]); // No artworks found
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ ids: '999,888' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(0);
      expect(responseData.total).toBe(0);
    });

    it('should handle partial results when some artworks not found', async () => {
      const mockCollection = createMockCollection([mockArtworkDocument1]); // Only one found
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork1);

      const request = createMockRequest({ ids: '123,999' }); // 123 exists, 999 doesn't
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(1);
      expect(responseData.artworks[0]).toEqual(mockTransformedArtwork1);
      expect(responseData.total).toBe(1);
    });

    it('should handle transformation failure for individual artworks', async () => {
      const mockCollection = createMockCollection([
        mockArtworkDocument1,
        mockArtworkDocument2,
      ]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      // First artwork transforms successfully, second fails
      mockTransformArtwork
        .mockReturnValueOnce(mockTransformedArtwork1)
        .mockImplementationOnce(() => {
          throw new Error('Transformation failed');
        });

      const request = createMockRequest({ ids: '123,456' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(1); // Only successful transformation
      expect(responseData.artworks[0]).toEqual(mockTransformedArtwork1);
      expect(responseData.total).toBe(1);

      expect(mockApiLogger.warn).toHaveBeenCalledWith(
        {
          error: 'Transformation failed',
          artworkId: 456,
        },
        'Failed to transform artwork 456'
      );
    });

    it('should handle non-Error transformation failures', async () => {
      const mockCollection = createMockCollection([mockArtworkDocument1]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      mockTransformArtwork.mockImplementation(() => {
        throw 'String error'; // Non-Error object
      });

      const request = createMockRequest({ ids: '123' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(0); // Failed transformation filtered out
      expect(responseData.total).toBe(0);

      expect(mockApiLogger.warn).toHaveBeenCalledWith(
        {
          error: 'Unknown error',
          artworkId: 123,
        },
        'Failed to transform artwork 123'
      );
    });

    it('should handle MongoDB connection error', async () => {
      const connectionError = new Error('MongoDB connection failed');
      mockGetCollection.mockRejectedValue(connectionError);

      const request = createMockRequest({ ids: '123' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to fetch artworks');
      expect(responseData.message).toBe(
        'An internal server error occurred while fetching artworks'
      );
      expect(responseData.details).toEqual({ idsParam: '123' });

      expect(mockApiLogger.error).toHaveBeenCalledWith(
        {
          error: 'MongoDB connection failed',
          idsParam: '123',
          stack: expect.any(String),
        },
        'Error fetching artworks by IDs from MongoDB'
      );
    });

    it('should handle MongoDB query error', async () => {
      const queryError = new Error('Invalid query');
      const mockCollection = {
        find: jest.fn().mockReturnValue({
          toArray: jest.fn().mockRejectedValue(queryError),
        }),
      };
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ ids: '123,456' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to fetch artworks');
      expect(responseData.details).toEqual({ idsParam: '123,456' });
    });

    it('should handle non-Error database exceptions', async () => {
      const nonErrorException = 'Database service unavailable';
      mockGetCollection.mockRejectedValue(nonErrorException);

      const request = createMockRequest({ ids: '123' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to fetch artworks');

      expect(mockApiLogger.error).toHaveBeenCalledWith(
        {
          error: 'Unknown error',
          idsParam: '123',
          stack: undefined,
        },
        'Error fetching artworks by IDs from MongoDB'
      );
    });

    it('should use correct MongoDB collection', async () => {
      const mockCollection = createMockCollection([mockArtworkDocument1]);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork1);

      const request = createMockRequest({ ids: '123' });
      await GET(request, createMockContext({ lang: 'en' }));

      expect(mockGetCollection).toHaveBeenCalledWith('artworks');
    });

    it('should convert ObjectId toString for transformation', async () => {
      const mockObjectId = {
        toString: jest.fn().mockReturnValue('507f1f77bcf86cd799439011'),
      };

      const artworkWithObjectId = {
        ...mockArtworkDocument1,
        _id: mockObjectId,
      };

      const mockCollection = createMockCollection([artworkWithObjectId]);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork1);

      const request = createMockRequest({ ids: '123' });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      expect(mockObjectId.toString).toHaveBeenCalled();
      expect(mockTransformArtwork).toHaveBeenCalledWith(
        expect.objectContaining({
          _id: { $oid: '507f1f77bcf86cd799439011' },
        }),
        'en'
      );
    });

    it('should handle artwork without _id field', async () => {
      const artworkWithoutId = {
        ...mockArtworkDocument1,
        _id: null,
      };

      const mockCollection = createMockCollection([artworkWithoutId]);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork1);

      const request = createMockRequest({ ids: '123' });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      expect(mockTransformArtwork).toHaveBeenCalledWith(
        expect.objectContaining({
          _id: undefined,
        }),
        'en'
      );
    });

    it('should handle large number of IDs', async () => {
      const manyIds = Array.from({ length: 100 }, (_, i) => i + 1);
      const idsParam = manyIds.join(',');

      const mockCollection = createMockCollection([]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ ids: idsParam });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      expect(mockCollection.find).toHaveBeenCalledWith({
        Id: { $in: manyIds },
      });
    });

    it('should handle zero ID correctly', async () => {
      const artworkWithZeroId = {
        ...mockArtworkDocument1,
        Id: 0,
      };

      const mockCollection = createMockCollection([artworkWithZeroId]);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue({
        ...mockTransformedArtwork1,
        id: 0,
      });

      const request = createMockRequest({ ids: '0' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(1);
      expect(responseData.artworks[0].id).toBe(0);
    });

    it('should handle duplicate IDs in request', async () => {
      const mockCollection = createMockCollection([mockArtworkDocument1]);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork1);

      const request = createMockRequest({ ids: '123,123,123' });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      // Should include all IDs (no deduplication)
      expect(mockCollection.find).toHaveBeenCalledWith({
        Id: { $in: [123, 123, 123] },
      });
    });
  });
});
