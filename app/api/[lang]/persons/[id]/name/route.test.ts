import { GET } from '@/app/api/[lang]/persons/[id]/name/route';
import { apiLogger } from '@/app/lib/logger';
import { getCollection } from '@/ingest/mongodb/config';
import { NextRequest } from 'next/server';

// Mock MongoDB connection
jest.mock('@/ingest/mongodb/config', () => ({
  getCollection: jest.fn(),
}));

// Mock API logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
  },
}));

describe('/api/[lang]/persons/[id]/name/route', () => {
  const mockGetCollection = getCollection as jest.MockedFunction<
    typeof getCollection
  >;
  const mockApiLogger = apiLogger as jest.Mocked<typeof apiLogger>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET', () => {
    const createMockRequest = (
      url = 'http://localhost:3000/api/en/persons/123/name'
    ) => {
      return new NextRequest(url);
    };

    const createMockContext = (params: { id: string; lang: string }) => ({
      params: Promise.resolve(params),
    });

    const mockPersonDocument = {
      Id: 123,
      PerPersonTxt_de: 'Pablo Picasso',
      PerPersonTxt_en: 'Pablo Picasso',
      PerFirstNameTxt: 'Pablo',
      PerLastNameTxt: 'Picasso',
      PerDateTxt_de: '1881 Malaga – 1973 Mougins',
      PerDateTxt_en: '1881 Malaga – 1973 Mougins',
    };

    const createMockCollection = (document: any) => ({
      findOne: jest.fn().mockResolvedValue(document),
    });

    it('should return person name successfully in English', async () => {
      const mockCollection = createMockCollection(mockPersonDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toEqual({
        id: 123,
        name: 'Pablo Picasso (1881-1973)',
      });

      // Verify MongoDB query
      expect(mockCollection.findOne).toHaveBeenCalledWith(
        { Id: 123 },
        {
          projection: {
            Id: 1,
            PerPersonTxt_de: 1,
            PerPersonTxt_en: 1,
            PerFirstNameTxt: 1,
            PerLastNameTxt: 1,
            PerDateTxt_de: 1,
            PerDateTxt_en: 1,
          },
        }
      );
    });

    it('should return person name successfully in German', async () => {
      const mockCollection = createMockCollection(mockPersonDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest(
        'http://localhost:3000/api/de/persons/123/name'
      );
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'de' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data.name).toBe('Pablo Picasso (1881-1973)');
    });

    it('should handle person without first/last name using German text', async () => {
      const personWithoutNames = {
        ...mockPersonDocument,
        PerFirstNameTxt: null,
        PerLastNameTxt: null,
        PerPersonTxt_de: 'Deutscher Künstler',
        PerPersonTxt_en: 'German Artist',
      };

      const mockCollection = createMockCollection(personWithoutNames);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest(
        'http://localhost:3000/api/de/persons/123/name'
      );
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'de' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data.name).toBe('Deutscher Künstler (1881-1973)');
    });

    it('should handle person without first/last name using English text', async () => {
      const personWithoutNames = {
        ...mockPersonDocument,
        PerFirstNameTxt: null,
        PerLastNameTxt: null,
        PerPersonTxt_de: 'Deutscher Künstler',
        PerPersonTxt_en: 'German Artist',
      };

      const mockCollection = createMockCollection(personWithoutNames);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest(
        'http://localhost:3000/api/en/persons/123/name'
      );
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data.name).toBe('German Artist (1881-1973)');
    });

    it('should handle person with living artist notation (*year)', async () => {
      const livingArtist = {
        ...mockPersonDocument,
        PerDateTxt_de: '*1950 Berlin',
        PerDateTxt_en: '*1950 Berlin',
      };

      const mockCollection = createMockCollection(livingArtist);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data.name).toBe('Pablo Picasso (1950)');
    });

    it('should handle person without date information', async () => {
      const personWithoutDates = {
        ...mockPersonDocument,
        PerDateTxt_de: null,
        PerDateTxt_en: null,
      };

      const mockCollection = createMockCollection(personWithoutDates);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data.name).toBe('Pablo Picasso'); // No dates appended
    });

    it('should handle person with empty date text', async () => {
      const personWithEmptyDates = {
        ...mockPersonDocument,
        PerDateTxt_de: '',
        PerDateTxt_en: '',
      };

      const mockCollection = createMockCollection(personWithEmptyDates);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data.name).toBe('Pablo Picasso'); // No dates appended
    });

    it('should handle person not found error', async () => {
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

    it('should handle MongoDB connection error', async () => {
      const connectionError = new Error('MongoDB connection failed');
      mockGetCollection.mockRejectedValue(connectionError);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.success).toBe(false);
      expect(responseData.error).toBe('Internal server error');
      expect(responseData.message).toBe('Failed to fetch person name');

      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: connectionError, personId: '123' },
        'Error fetching person name from MongoDB'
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
      expect(responseData.message).toBe('Failed to fetch person name');

      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: queryError, personId: '123' },
        'Error fetching person name from MongoDB'
      );
    });

    it('should handle numeric person ID correctly', async () => {
      const mockCollection = createMockCollection(mockPersonDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '42', lang: 'en' })
      );

      expect(response.status).toBe(200);
      expect(mockCollection.findOne).toHaveBeenCalledWith(
        { Id: 42 }, // Should be parsed as number
        expect.any(Object)
      );
    });

    it('should handle complex date formats correctly', async () => {
      const personWithComplexDates = {
        ...mockPersonDocument,
        PerDateTxt_de: '1900 Wien – 1980 New York',
        PerDateTxt_en: '1900 Vienna – 1980 New York',
      };

      const mockCollection = createMockCollection(personWithComplexDates);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data.name).toBe('Pablo Picasso (1900-1980)');
    });

    it('should handle person with only localized German text', async () => {
      const personGermanOnly = {
        ...mockPersonDocument,
        PerFirstNameTxt: null,
        PerLastNameTxt: null,
        PerPersonTxt_de: 'Unbekannter Künstler',
        PerPersonTxt_en: null,
      };

      const mockCollection = createMockCollection(personGermanOnly);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data.name).toBe(' (1881-1973)');
    });

    it('should handle person with only localized English text', async () => {
      const personEnglishOnly = {
        ...mockPersonDocument,
        PerFirstNameTxt: null,
        PerLastNameTxt: null,
        PerPersonTxt_de: null,
        PerPersonTxt_en: 'Unknown Artist',
      };

      const mockCollection = createMockCollection(personEnglishOnly);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest(
        'http://localhost:3000/api/de/persons/123/name'
      );
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'de' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data.name).toBe(' (1881-1973)');
    });

    it('should handle person with no name information', async () => {
      const personWithoutAnyName = {
        ...mockPersonDocument,
        PerFirstNameTxt: null,
        PerLastNameTxt: null,
        PerPersonTxt_de: null,
        PerPersonTxt_en: null,
      };

      const mockCollection = createMockCollection(personWithoutAnyName);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data.name).toBe(' (1881-1973)'); // Just dates
    });

    it('should handle person with empty name strings', async () => {
      const personWithEmptyNames = {
        ...mockPersonDocument,
        PerFirstNameTxt: '',
        PerLastNameTxt: '',
        PerPersonTxt_de: '',
        PerPersonTxt_en: '',
      };

      const mockCollection = createMockCollection(personWithEmptyNames);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data.name).toBe(' (1881-1973)'); // Just dates when all names are empty
    });

    it('should handle malformed date text gracefully', async () => {
      const personWithMalformedDates = {
        ...mockPersonDocument,
        PerDateTxt_de: 'invalid date format',
        PerDateTxt_en: 'invalid date format',
      };

      const mockCollection = createMockCollection(personWithMalformedDates);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data.name).toBe('Pablo Picasso'); // No dates appended for malformed dates
    });

    it('should use correct MongoDB collection', async () => {
      const mockCollection = createMockCollection(mockPersonDocument);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest();
      await GET(request, createMockContext({ id: '123', lang: 'en' }));

      expect(mockGetCollection).toHaveBeenCalledWith('persons');
    });

    it('should handle zero ID correctly', async () => {
      const mockCollection = createMockCollection({
        ...mockPersonDocument,
        Id: 0,
      });
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '0', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data.id).toBe(0);
      expect(mockCollection.findOne).toHaveBeenCalledWith(
        { Id: 0 },
        expect.any(Object)
      );
    });
  });
});
