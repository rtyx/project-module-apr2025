import { GET } from '@/app/api/[lang]/persons/[id]/name/route';
import { apiLogger } from '@/app/lib/logger';
import { PersonRepository } from '@/app/lib/repositories/person-repository';
import { NextRequest } from 'next/server';

// Mock PersonRepository
jest.mock('@/app/lib/repositories/person-repository');
const MockPersonRepository = PersonRepository as jest.MockedClass<
  typeof PersonRepository
>;

// Mock API logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
  },
}));

describe('/api/[lang]/persons/[id]/name/route', () => {
  const mockApiLogger = apiLogger as jest.Mocked<typeof apiLogger>;
  let mockPersonRepository: jest.Mocked<PersonRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockPersonRepository = {
      findById: jest.fn(),
    } as any;
    MockPersonRepository.mockImplementation(() => mockPersonRepository);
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

    const mockPerson = {
      id: 123,
      name: 'Pablo Picasso',
      firstName: 'Pablo',
      lastName: 'Picasso',
      dates: '1881 Malaga – 1973 Mougins',
      nameSort: 'Picasso, Pablo',
      lastModified: '2023-01-01T00:00:00Z',
      birthYear: 1881,
      deathYear: 1973,
      birthDate: null,
      deathDate: null,
      birthPlace: null,
      deathPlace: null,
      biography: null,
      nationality: null,
      profession: null,
      title: null,
      gndLink: null,
      externalUrls: [],
      artworksRef: {
        module: 'Object',
        totalSizeLnu: 0,
        items: [],
      },
      personsRef: {
        module: 'Person',
        totalSizeLnu: 0,
        items: [],
      },
    };

    it('should return person name successfully in English', async () => {
      mockPersonRepository.findById.mockResolvedValue({
        found: true,
        person: mockPerson,
      });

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

      // Verify repository was called correctly
      expect(mockPersonRepository.findById).toHaveBeenCalledWith({
        id: 123,
        lang: 'en',
      });
    });

    it('should return person name successfully in German', async () => {
      const germanPerson = {
        ...mockPerson,
        name: 'Pablo Picasso',
        dates: '1881 Malaga – 1973 Mougins',
      };

      mockPersonRepository.findById.mockResolvedValue({
        found: true,
        person: germanPerson,
      });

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
      expect(responseData.data).toEqual({
        id: 123,
        name: 'Pablo Picasso (1881-1973)',
      });

      expect(mockPersonRepository.findById).toHaveBeenCalledWith({
        id: 123,
        lang: 'de',
      });
    });

    it('should handle person not found', async () => {
      mockPersonRepository.findById.mockResolvedValue({
        found: false,
        person: null,
      });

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

    it('should handle missing person ID', async () => {
      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Person ID is required');
    });

    it('should handle person with only name (no first/last)', async () => {
      const personWithOnlyName = {
        ...mockPerson,
        firstName: null,
        lastName: null,
        name: 'Anonymous Artist',
        dates: 'Unknown',
      };

      mockPersonRepository.findById.mockResolvedValue({
        found: true,
        person: personWithOnlyName,
      });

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
        name: 'Anonymous Artist',
      });
    });

    it('should handle person with birth year only (living artist)', async () => {
      const livingArtist = {
        ...mockPerson,
        dates: '*1980',
        deathYear: null,
      };

      mockPersonRepository.findById.mockResolvedValue({
        found: true,
        person: livingArtist,
      });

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
        name: 'Pablo Picasso (1980)',
      });
    });

    it('should handle numeric person ID correctly', async () => {
      mockPersonRepository.findById.mockResolvedValue({
        found: true,
        person: mockPerson,
      });

      const request = createMockRequest(
        'http://localhost:3000/api/en/persons/42/name'
      );
      const response = await GET(
        request,
        createMockContext({ id: '42', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data.id).toBe(123);
      expect(mockPersonRepository.findById).toHaveBeenCalledWith({
        id: 42,
        lang: 'en',
      });
    });

    it('should handle zero ID correctly', async () => {
      const zeroIdPerson = { ...mockPerson, id: 0 };
      mockPersonRepository.findById.mockResolvedValue({
        found: true,
        person: zeroIdPerson,
      });

      const request = createMockRequest(
        'http://localhost:3000/api/en/persons/0/name'
      );
      const response = await GET(
        request,
        createMockContext({ id: '0', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data.id).toBe(0);
      expect(mockPersonRepository.findById).toHaveBeenCalledWith({
        id: 0,
        lang: 'en',
      });
    });

    it('should handle repository errors', async () => {
      const error = new Error('Database connection failed');
      mockPersonRepository.findById.mockRejectedValue(error);

      const request = createMockRequest();
      const response = await GET(
        request,
        createMockContext({ id: '123', lang: 'en' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.success).toBe(false);
      expect(responseData.error).toBe('Internal server error');
      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error, personId: '123' },
        'Error fetching person name from MongoDB'
      );
    });
  });
});
