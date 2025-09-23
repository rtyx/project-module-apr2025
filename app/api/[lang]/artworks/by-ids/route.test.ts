import { GET } from '@/app/api/[lang]/artworks/by-ids/route';
import { apiLogger } from '@/app/lib/logger';
import { ArtworkRepository } from '@/app/lib/repositories/artwork-repository';

// Mock ArtworkRepository
jest.mock('@/app/lib/repositories/artwork-repository');
const MockArtworkRepository = ArtworkRepository as jest.MockedClass<
  typeof ArtworkRepository
>;

// Mock API logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

describe('/api/[lang]/artworks/by-ids/route', () => {
  const mockApiLogger = apiLogger as jest.Mocked<typeof apiLogger>;
  let mockArtworkRepository: jest.Mocked<ArtworkRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockArtworkRepository = {
      findByIds: jest.fn(),
    } as any;
    MockArtworkRepository.mockImplementation(() => mockArtworkRepository);
  });

  describe('GET', () => {
    const createMockRequest = (ids: string) => {
      const url = `http://localhost:3000/api/en/artworks/by-ids?ids=${ids}`;
      return new Request(url);
    };

    const createMockContext = (params: { lang: string }) => ({
      params: Promise.resolve(params),
    });

    const mockTransformedArtwork1 = {
      id: 123,
      title: 'Test Artwork 1',
      titleDate: '2023',
      titleFurther: 'Additional Title',
      date: '2023',
      dateSort: '2023',
      briefDescription: 'A test artwork',
      materialTechnique: 'Oil on canvas',
      dimensions: '50x50cm',
      creditline: 'Test Credit',
      inventoryKey: 'INV-123',
      objectNumber: 'OBJ-123',
      acquisitionYear: '2023',
      personSort: 'Artist, Test',
      personList: 'Test Artist',
      multiplePersons: false,
      categoryId: null,
      systematicId: null,
      lastModified: '2023-01-01T00:00:00Z',
      provenanceLiterature: null,
      aboutProvenance: null,
      multimediaReference: null,
      briefDescriptionSource: null,
      provenanceWithoutDate: null,
      provenanceText: null,
      inscription: null,
      currentLocation: null,
      persons: [],
      personsDisplay: null,
      keywords: [],
      movements: [],
      place: null,
      technique: 'Oil on canvas',
      credit: 'Test Credit',
      imageUrl: null,
      onView: true,
      recentAcquisition: false,
      literature: '',
      source: null,
      onViewTest: false,
      groupRefs: [],
      personDates: [],
      oid: '123',
      systematic: null,
      category: null,
      inventoryNumber: 'INV-123',
    };

    const mockTransformedArtwork2 = {
      ...mockTransformedArtwork1,
      id: 124,
      title: 'Test Artwork 2',
    };

    it('should return artworks successfully', async () => {
      mockArtworkRepository.findByIds.mockResolvedValue({
        artworks: [mockTransformedArtwork1, mockTransformedArtwork2],
        total: 2,
      });

      const request = createMockRequest('123,124');
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(2);
      expect(responseData.total).toBe(2);
      expect(responseData.artworks[0]).toEqual(mockTransformedArtwork1);
      expect(responseData.artworks[1]).toEqual(mockTransformedArtwork2);

      expect(mockArtworkRepository.findByIds).toHaveBeenCalledWith({
        ids: [123, 124],
        lang: 'en',
      });
    });

    it('should handle single artwork ID', async () => {
      mockArtworkRepository.findByIds.mockResolvedValue({
        artworks: [mockTransformedArtwork1],
        total: 1,
      });

      const request = createMockRequest('123');
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(1);
      expect(responseData.total).toBe(1);
      expect(responseData.artworks[0]).toEqual(mockTransformedArtwork1);

      expect(mockArtworkRepository.findByIds).toHaveBeenCalledWith({
        ids: [123],
        lang: 'en',
      });
    });

    it('should handle empty IDs parameter', async () => {
      const request = new Request(
        'http://localhost:3000/api/en/artworks/by-ids'
      );
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('No artwork IDs provided');
      expect(responseData.message).toBe('The ids parameter is required');
    });

    it('should handle invalid language parameter', async () => {
      const request = createMockRequest('123');
      const response = await GET(
        request,
        createMockContext({ lang: 'invalid' })
      );
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Invalid language parameter');
      expect(responseData.message).toBe('Language must be "de" or "en"');
    });

    it('should handle empty IDs after parsing', async () => {
      const request = createMockRequest('invalid,also-invalid');
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(0);
      expect(responseData.total).toBe(0);

      // Repository should not be called when there are no valid IDs
      expect(mockArtworkRepository.findByIds).not.toHaveBeenCalled();
    });

    it('should handle mixed valid and invalid IDs', async () => {
      mockArtworkRepository.findByIds.mockResolvedValue({
        artworks: [mockTransformedArtwork1],
        total: 1,
      });

      const request = createMockRequest('123,invalid,124,also-invalid');
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(1);
      expect(responseData.total).toBe(1);

      expect(mockArtworkRepository.findByIds).toHaveBeenCalledWith({
        ids: [123, 124],
        lang: 'en',
      });
    });

    it('should handle German language', async () => {
      mockArtworkRepository.findByIds.mockResolvedValue({
        artworks: [mockTransformedArtwork1],
        total: 1,
      });

      const request = createMockRequest('123');
      const response = await GET(request, createMockContext({ lang: 'de' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(1);

      expect(mockArtworkRepository.findByIds).toHaveBeenCalledWith({
        ids: [123],
        lang: 'de',
      });
    });

    it('should handle repository errors', async () => {
      const error = new Error('Database connection failed');
      mockArtworkRepository.findByIds.mockRejectedValue(error);

      const request = createMockRequest('123');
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
          error: 'Database connection failed',
          idsParam: '123',
          stack: expect.any(String),
        },
        'Error fetching artworks by IDs from MongoDB'
      );
    });

    it('should handle whitespace in IDs parameter', async () => {
      mockArtworkRepository.findByIds.mockResolvedValue({
        artworks: [mockTransformedArtwork1, mockTransformedArtwork2],
        total: 2,
      });

      const request = createMockRequest(' 123 , 124 ');
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(2);

      expect(mockArtworkRepository.findByIds).toHaveBeenCalledWith({
        ids: [123, 124],
        lang: 'en',
      });
    });

    it('should handle large number of IDs', async () => {
      const largeIdList = Array.from({ length: 100 }, (_, i) => i + 1);
      const idsParam = largeIdList.join(',');

      mockArtworkRepository.findByIds.mockResolvedValue({
        artworks: [mockTransformedArtwork1],
        total: 1,
      });

      const request = createMockRequest(idsParam);
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(mockArtworkRepository.findByIds).toHaveBeenCalledWith({
        ids: largeIdList,
        lang: 'en',
      });
    });
  });
});
