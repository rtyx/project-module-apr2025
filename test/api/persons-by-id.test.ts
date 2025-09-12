import { NextRequest } from 'next/server';
import { GET } from '@/app/api/[lang]/persons/[id]/route';
import { getCollection } from '@/ingest/mongodb/config';
import { transformPerson } from '@/app/lib/mappers/person-mapper';
import { apiLogger } from '@/app/lib/logger';

// Mock MongoDB connection
jest.mock('@/ingest/mongodb/config', () => ({
  getCollection: jest.fn(),
}));

// Mock person mapper
jest.mock('@/app/lib/mappers/person-mapper', () => ({
  transformPerson: jest.fn(),
}));

// Mock API logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
  },
}));

describe('/api/[lang]/persons/[id]/route', () => {
  const mockGetCollection = getCollection as jest.MockedFunction<
    typeof getCollection
  >;
  const mockTransformPerson = transformPerson as jest.MockedFunction<
    typeof transformPerson
  >;
  const mockApiLogger = apiLogger as jest.Mocked<typeof apiLogger>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET', () => {
    const createMockRequest = (
      url = 'http://localhost:3000/api/en/persons/123'
    ) => {
      return new NextRequest(url);
    };

    const createMockContext = (params: { id: string; lang: string }) => ({
      params: Promise.resolve(params),
    });

    const mockPersonDocument = {
      _id: { $oid: '507f1f77bcf86cd799439011' },
      Id: 123,
      PerPersonTxt_de: 'Pablo Picasso',
      PerPersonTxt_en: 'Pablo Picasso',
      PerFirstNameTxt: 'Pablo',
      PerLastNameTxt: 'Picasso',
      PerDateTxt_de: '1881 Malaga – 1973 Mougins',
      PerDateTxt_en: '1881 Malaga – 1973 Mougins',
      PerBriefDescriptionClb_de: 'Spanischer Maler und Bildhauer',
      PerBriefDescriptionClb_en: 'Spanish painter and sculptor',
      PerNationalityRef: {
        Items: [{ Name: 'Spanish' }],
      },
      PerObjectRef: {
        Items: [{ ReferencedId: 456 }, { ReferencedId: 789 }],
      },
    };

    const mockTransformedPerson = {
      id: 123,
      name: 'Pablo Picasso',
      firstName: 'Pablo',
      lastName: 'Picasso',
      dates: '1881-1973',
      briefDescription: 'Spanish painter and sculptor',
      nationality: ['Spanish'],
      artworksRef: {
        module: 'Object',
        totalSizeLnu: 2,
        items: [],
      },
      externalUrls: [],
      personsRef: {
        module: 'Person',
        totalSizeLnu: 0,
        items: [],
      },
    };

    const createMockCollection = (document: any) => ({
      findOne: jest.fn().mockResolvedValue(document),
    });

    it('should return person successfully in English', async () => {
      const mockCollection = createMockCollection(mockPersonDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformPerson.mockReturnValue(mockTransformedPerson);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toEqual(mockTransformedPerson);

      // Verify MongoDB query
      expect(mockCollection.findOne).toHaveBeenCalledWith({
        Id: 123,
      });

      // Verify transformation was called with correct parameters
      expect(mockTransformPerson).toHaveBeenCalledWith(
        expect.objectContaining({
          ...mockPersonDocument,
          _id: { $oid: mockPersonDocument._id.$oid },
        }),
        'en'
      );
    });

    it('should return person successfully in German', async () => {
      const mockCollection = createMockCollection(mockPersonDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformPerson.mockReturnValue(mockTransformedPerson);

      const request = createMockRequest(
        'http://localhost:3000/api/de/persons/123'
      );
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'de' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(mockTransformPerson).toHaveBeenCalledWith(
        expect.any(Object),
        'de'
      );
    });

    it('should handle person not found', async () => {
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
      expect(responseData.error).toBe('Person not found');
      expect(responseData.message).toBe(
        'Person with ID 999 does not exist in the database'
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
      expect(responseData.error).toBe('Person ID is required');
    });

    it('should handle transformation error', async () => {
      const mockCollection = createMockCollection(mockPersonDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const transformationError = new Error('Transformation failed');
      mockTransformPerson.mockImplementation(() => {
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
      expect(responseData.error).toBe('Internal server error');
      expect(responseData.message).toBe('Failed to fetch person data');

      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: transformationError, personId: '123' },
        'Error fetching person from MongoDB'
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
      expect(responseData.error).toBe('Database connection failed');
      expect(responseData.message).toBe('Unable to connect to the database');

      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: connectionError, personId: '123' },
        'Error fetching person from MongoDB'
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
      expect(responseData.message).toBe('Failed to fetch person data');

      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: queryError, personId: '123' },
        'Error fetching person from MongoDB'
      );
    });

    it('should handle specific MongoDB error messages', async () => {
      const mongoError = new Error('MongoDB server selection timeout');
      mockGetCollection.mockRejectedValue(mongoError);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(503);
      expect(responseData.success).toBe(false);
      expect(responseData.error).toBe('Database connection failed');
      expect(responseData.message).toBe('Unable to connect to the database');
    });

    it('should handle numeric person ID correctly', async () => {
      const mockCollection = createMockCollection(mockPersonDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformPerson.mockReturnValue(mockTransformedPerson);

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

    it('should handle person without _id field', async () => {
      const personWithoutId = {
        ...mockPersonDocument,
        _id: null,
      };

      const mockCollection = createMockCollection(personWithoutId);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformPerson.mockReturnValue(mockTransformedPerson);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );

      expect(response.status).toBe(200);
      expect(mockTransformPerson).toHaveBeenCalledWith(
        expect.objectContaining({
          _id: null,
        }),
        'en'
      );
    });

    it('should use correct MongoDB collection', async () => {
      const mockCollection = createMockCollection(mockPersonDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformPerson.mockReturnValue(mockTransformedPerson);

      const request = createMockRequest();
      await GET(request, createMockContext({ id: '123', lang: 'en' }));

      expect(mockGetCollection).toHaveBeenCalledWith('persons');
    });

    it('should handle zero ID correctly', async () => {
      const personWithZeroId = {
        ...mockPersonDocument,
        Id: 0,
      };

      const mockCollection = createMockCollection(personWithZeroId);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformPerson.mockReturnValue(mockTransformedPerson);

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

    it('should handle complex person document structure', async () => {
      const complexPersonDocument = {
        ...mockPersonDocument,
        PerNationalityRef: {
          Items: [{ Name: 'Spanish' }, { Name: 'French' }],
        },
        PerObjectRef: {
          Items: [
            { ReferencedId: 456, Title: 'Artwork 1' },
            { ReferencedId: 789, Title: 'Artwork 2' },
            { ReferencedId: 101, Title: 'Artwork 3' },
          ],
        },
        PerExternalUrlRef: {
          Items: [
            { Url: 'https://example.com/picasso' },
            { Url: 'https://museum.com/artist/picasso' },
          ],
        },
      };

      const mockCollection = createMockCollection(complexPersonDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformPerson.mockReturnValue(mockTransformedPerson);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );

      expect(response.status).toBe(200);
      expect(mockTransformPerson).toHaveBeenCalledWith(
        expect.objectContaining(complexPersonDocument),
        'en'
      );
    });

    it('should handle non-Error exceptions', async () => {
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
      expect(responseData.message).toBe('Failed to fetch person data');
    });

    it('should handle non-Error transformation failures', async () => {
      const mockCollection = createMockCollection(mockPersonDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      mockTransformPerson.mockImplementation(() => {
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
      expect(responseData.error).toBe('Internal server error');
      expect(responseData.message).toBe('Failed to fetch person data');
    });

    it('should handle invalid ID format gracefully', async () => {
      const mockCollection = createMockCollection(mockPersonDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformPerson.mockReturnValue(mockTransformedPerson);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: 'abc123', lang: 'en' })
      );

      // Should still try to parse as integer (NaN becomes 0 or causes query issues)
      expect(mockCollection.findOne).toHaveBeenCalledWith({
        Id: NaN,
      });
    });

    it('should handle person document with missing required fields', async () => {
      const incompletePersonDocument = {
        Id: 123,
        // Missing most fields
      };

      const mockCollection = createMockCollection(incompletePersonDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);
      mockTransformPerson.mockReturnValue(mockTransformedPerson);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );

      expect(response.status).toBe(200);
      expect(mockTransformPerson).toHaveBeenCalledWith(
        expect.objectContaining({
          Id: 123,
        }),
        'en'
      );
    });
  });
});
