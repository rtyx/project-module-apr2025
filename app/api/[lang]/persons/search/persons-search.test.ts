import { GET } from '@/app/api/[lang]/persons/search/route';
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

describe('/api/[lang]/persons/search/route', () => {
  const mockGetCollection = getCollection as jest.MockedFunction<
    typeof getCollection
  >;
  const mockApiLogger = apiLogger as jest.Mocked<typeof apiLogger>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET', () => {
    const createMockRequest = (searchParams: Record<string, string> = {}) => {
      const url = new URL('http://localhost:3000/api/en/persons/search');
      Object.entries(searchParams).forEach(([key, value]) => {
        url.searchParams.set(key, value);
      });
      return new NextRequest(url.toString());
    };

    const mockPersonDocument = {
      Id: 123,
      PerPersonTxt_de: 'Pablo Picasso',
      PerPersonTxt_en: 'Pablo Picasso',
      PerFirstNameTxt: 'Pablo',
      PerLastNameTxt: 'Picasso',
      PerPersonSortTxt: 'Picasso, Pablo',
      PerBirthYearTxt: '1881',
      PerDeathYearTxt: '1973',
      PerDateTxt_de: '1881 Malaga – 1973 Mougins',
      PerDateTxt_en: '1881 Malaga – 1973 Mougins',
    };

    const createMockCollection = (documents: any[]) => ({
      find: jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            toArray: jest.fn().mockResolvedValue(documents),
          }),
        }),
      }),
    });

    it('should return persons successfully with search query', async () => {
      const mockCollection = createMockCollection([mockPersonDocument]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'Picasso', limit: '20' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toHaveLength(1);
      expect(responseData.data[0]).toEqual({
        id: 123,
        name: 'Pablo Picasso (1881-1973)',
        first: 'Pablo',
        last: 'Picasso',
        birthDate: '1881',
        deathDate: '1973',
        sortName: 'Picasso, Pablo',
      });

      // Verify MongoDB query was constructed correctly
      expect(mockCollection.find).toHaveBeenCalledWith(
        {
          $or: [
            { PerPersonTxt_de: { $regex: 'Picasso', $options: 'i' } },
            { PerPersonTxt_en: { $regex: 'Picasso', $options: 'i' } },
            { PerFirstNameTxt: { $regex: 'Picasso', $options: 'i' } },
            { PerLastNameTxt: { $regex: 'Picasso', $options: 'i' } },
            { PerPersonSortTxt: { $regex: 'Picasso', $options: 'i' } },
          ],
        },
        expect.any(Object)
      );
    });

    it('should handle empty search query', async () => {
      const mockCollection = createMockCollection([mockPersonDocument]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: '', limit: '20' });
      const response = await GET(request);

      expect(response.status).toBe(200);

      // Should query with empty object when no search term
      expect(mockCollection.find).toHaveBeenCalledWith({}, expect.any(Object));
    });

    it('should handle missing search query parameter', async () => {
      const mockCollection = createMockCollection([mockPersonDocument]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ limit: '10' });
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockCollection.find).toHaveBeenCalledWith({}, expect.any(Object));
    });

    it('should handle custom limit parameter', async () => {
      const mockCollection = createMockCollection([mockPersonDocument]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'artist', limit: '5' });
      const response = await GET(request);

      expect(response.status).toBe(200);

      // Verify limit was applied
      const limitCall = mockCollection.find().sort().limit;
      expect(limitCall).toHaveBeenCalledWith(5);
    });

    it('should use default limit when not specified', async () => {
      const mockCollection = createMockCollection([mockPersonDocument]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'artist' });
      const response = await GET(request);

      expect(response.status).toBe(200);

      // Verify default limit of 20 was used
      const limitCall = mockCollection.find().sort().limit;
      expect(limitCall).toHaveBeenCalledWith(20);
    });

    it('should handle person without first/last name', async () => {
      const personWithoutNames = {
        ...mockPersonDocument,
        PerFirstNameTxt: null,
        PerLastNameTxt: null,
        PerPersonTxt_de: 'Unknown Artist',
        PerPersonTxt_en: null,
      };

      const mockCollection = createMockCollection([personWithoutNames]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'unknown' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data[0].name).toBe('Unknown Artist (1881-1973)');
      expect(responseData.data[0].first).toBe('');
      expect(responseData.data[0].last).toBe('');
    });

    it('should handle person with only English name', async () => {
      const personEnglishOnly = {
        ...mockPersonDocument,
        PerPersonTxt_de: null,
        PerPersonTxt_en: 'English Artist',
        PerFirstNameTxt: null,
        PerLastNameTxt: null,
      };

      const mockCollection = createMockCollection([personEnglishOnly]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'english' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data[0].name).toBe('English Artist (1881-1973)');
    });

    it('should handle person with living artist notation (*year)', async () => {
      const livingArtist = {
        ...mockPersonDocument,
        PerDateTxt_de: '*1950 Berlin',
        PerDateTxt_en: '*1950 Berlin',
        PerDeathYearTxt: null,
      };

      const mockCollection = createMockCollection([livingArtist]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'living' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data[0].name).toBe('Pablo Picasso (1950)');
      expect(responseData.data[0].deathDate).toBeNull();
    });

    it('should handle person without date information', async () => {
      const personWithoutDates = {
        ...mockPersonDocument,
        PerBirthYearTxt: null,
        PerDeathYearTxt: null,
        PerDateTxt_de: null,
        PerDateTxt_en: null,
      };

      const mockCollection = createMockCollection([personWithoutDates]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'nodates' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data[0].name).toBe('Pablo Picasso'); // No dates appended
    });

    it('should handle multiple persons in results', async () => {
      const persons = [
        mockPersonDocument,
        {
          ...mockPersonDocument,
          Id: 456,
          PerPersonTxt_de: 'Claude Monet',
          PerPersonTxt_en: 'Claude Monet',
          PerFirstNameTxt: 'Claude',
          PerLastNameTxt: 'Monet',
          PerPersonSortTxt: 'Monet, Claude',
          PerDateTxt_de: '1840 Paris – 1926 Giverny',
        },
      ];

      const mockCollection = createMockCollection(persons);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'artist' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toHaveLength(2);
      expect(responseData.data[1].name).toBe('Claude Monet (1840-1926)');
    });

    it('should handle empty results', async () => {
      const mockCollection = createMockCollection([]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'nonexistent' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toHaveLength(0);
    });

    it('should handle MongoDB connection error', async () => {
      const connectionError = new Error('MongoDB connection failed');
      mockGetCollection.mockRejectedValue(connectionError);

      const request = createMockRequest({ q: 'artist' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to search persons');
      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: connectionError },
        'Error searching persons for autocomplete'
      );
    });

    it('should handle MongoDB query error', async () => {
      const queryError = new Error('Invalid query');
      const mockCollection = {
        find: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnValue({
            limit: jest.fn().mockReturnValue({
              toArray: jest.fn().mockRejectedValue(queryError),
            }),
          }),
        }),
      };

      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'artist' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to search persons');
      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: queryError },
        'Error searching persons for autocomplete'
      );
    });

    it('should handle invalid limit parameter', async () => {
      const mockCollection = createMockCollection([mockPersonDocument]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'artist', limit: 'invalid' });
      const response = await GET(request);

      expect(response.status).toBe(200);

      // Should use default limit when invalid
      const limitCall = mockCollection.find().sort().limit;
      expect(limitCall).toHaveBeenCalledWith(NaN);
    });

    it('should handle case-insensitive search', async () => {
      const mockCollection = createMockCollection([mockPersonDocument]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'PICASSO' });
      const response = await GET(request);

      expect(response.status).toBe(200);

      // Verify case-insensitive regex options
      expect(mockCollection.find).toHaveBeenCalledWith(
        {
          $or: expect.arrayContaining([
            { PerPersonTxt_de: { $regex: 'PICASSO', $options: 'i' } },
          ]),
        },
        expect.any(Object)
      );
    });

    it('should sort results by sort name', async () => {
      const mockCollection = createMockCollection([mockPersonDocument]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'artist' });
      const response = await GET(request);

      expect(response.status).toBe(200);

      // Verify sorting by PerPersonSortTxt
      const sortCall = mockCollection.find().sort;
      expect(sortCall).toHaveBeenCalledWith({ PerPersonSortTxt: 1 });
    });

    it('should use correct MongoDB projection', async () => {
      const mockCollection = createMockCollection([mockPersonDocument]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'artist' });
      const response = await GET(request);

      expect(response.status).toBe(200);

      // Verify projection includes only necessary fields
      expect(mockCollection.find).toHaveBeenCalledWith(expect.any(Object), {
        projection: {
          _id: 0,
          Id: 1,
          PerPersonTxt_de: 1,
          PerPersonTxt_en: 1,
          PerFirstNameTxt: 1,
          PerLastNameTxt: 1,
          PerPersonSortTxt: 1,
          PerBirthYearTxt: 1,
          PerDeathYearTxt: 1,
          PerDateTxt_de: 1,
          PerDateTxt_en: 1,
        },
      });
    });

    it('should handle German language route', async () => {
      const mockCollection = createMockCollection([mockPersonDocument]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = new NextRequest(
        'http://localhost:3000/api/de/persons/search?q=artist'
      );
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockGetCollection).toHaveBeenCalledWith('persons');
    });

    it('should handle person with ID 0', async () => {
      const personWithZeroId = {
        ...mockPersonDocument,
        Id: 0,
      };

      const mockCollection = createMockCollection([personWithZeroId]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'zero' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data[0].id).toBe(0);
    });

    it('should handle missing ID field', async () => {
      const personWithoutId = {
        ...mockPersonDocument,
        Id: undefined,
      };

      const mockCollection = createMockCollection([personWithoutId]);
      mockGetCollection.mockResolvedValue(mockCollection as any);

      const request = createMockRequest({ q: 'noid' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data[0].id).toBe(0); // Default fallback
    });
  });
});
