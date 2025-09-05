import { GET } from '@/app/api/[lang]/artworks/route';
import { apiLogger } from '@/app/lib/logger';
import { solrClient } from '@/app/lib/solr';

// Mock Solr client
jest.mock('@/app/lib/solr', () => ({
  solrClient: {
    searchArtworks: jest.fn(),
  },
}));

// Mock API logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
  },
}));

describe('/api/[lang]/artworks/route', () => {
  const mockSolrClient = solrClient as jest.Mocked<typeof solrClient>;
  const mockApiLogger = apiLogger as jest.Mocked<typeof apiLogger>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET', () => {
    const createMockRequest = (searchParams: Record<string, string> = {}) => {
      const url = new URL('http://localhost:3000/api/en/artworks');
      Object.entries(searchParams).forEach(([key, value]) => {
        url.searchParams.set(key, value);
      });
      return new Request(url.toString());
    };

    const mockSolrArtwork = {
      oid: '12345',
      title: 'Test Artwork',
      titleDate: 'Test Artwork, 1920',
      titleFurther: 'Additional Title Info',
      date: '1920',
      dateSort: 1920,
      briefDescription: 'A beautiful test artwork',
      materialTechnique: 'Oil on canvas',
      dimensions: '100 x 80 cm',
      duration: null,
      creditline: 'Gift of Test Donor',
      inventoryKey: 'INV-001',
      objectNumber: 'OBJ-12345',
      acquisitionYear: 1985,
      personSort: 'Artist, Test',
      personList: ['Test Artist'],
      multiplePersons: false,
      lastModified: '2023-01-01T00:00:00Z',
      provenance: ['Previous Owner 1', 'Previous Owner 2'],
      location: ['Gallery A', 'Room 1'],
      persons: [{ id: 123, name: 'Test Artist' }],
      personNames: ['Test Artist'],
      keywords: ['modern', 'oil painting'],
      artisticMovements: ['Modernism'],
      imageUrl: 'https://example.com/image.jpg',
      thumbnailUrl: 'https://example.com/thumb.jpg',
      extraLargeImageUrl: 'https://example.com/large.jpg',
      score: 0.95,
      encodedId: 'encoded123',
      onView: true,
      recentAcquisition: false,
      literature: ['Art Book 1', 'Art Book 2'],
      source: 'Museum Collection',
      onViewTest: true,
      groupRefs: ['Group A'],
      personDates: ['1900-1980'],
      systematic: ['Painting'],
      category: ['Fine Arts'],
    };

    const mockSolrResponse = {
      artworks: [mockSolrArtwork],
      total: 1,
      facets: {
        categories: [{ value: 'Fine Arts', count: 10 }],
        movements: [{ value: 'Modernism', count: 5 }],
        keywords: [{ value: 'modern', count: 8 }],
      },
    };

    it('should return artworks successfully with default parameters', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(1);
      expect(responseData.total).toBe(1);
      expect(responseData.pagination).toEqual({
        page: 1,
        limit: 12,
        total: 1,
        totalPages: 1,
      });

      // Verify Solr was called with default parameters
      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith({
        query: undefined,
        pageSize: 12,
        start: 0,
        dateFrom: undefined,
        dateTo: undefined,
        withImages: undefined,
        artistId: undefined,
        categories: undefined,
        keywords: undefined,
        artisticMovements: undefined,
        provenanceStatuses: undefined,
      });
    });

    it('should handle search query parameter', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest({ q: 'impressionist paintings' });
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          query: 'impressionist paintings',
        })
      );
    });

    it('should handle pagination parameters', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue({
        ...mockSolrResponse,
        total: 50,
      });

      const request = createMockRequest({ page: '3', pageSize: '20' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.pagination).toEqual({
        page: 3,
        limit: 20,
        total: 50,
        totalPages: 3,
      });

      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          pageSize: 20,
          start: 40, // (page - 1) * pageSize
        })
      );
    });

    it('should handle date range filters', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest({ from: '1900', to: '2000' });
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          dateFrom: 1900,
          dateTo: 2000,
        })
      );
    });

    it('should handle withImages filter', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest({ withImages: 'true' });
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          withImages: 'true',
        })
      );
    });

    it('should handle person/artist filter', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest({ person: '123' });
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          artistId: 123,
        })
      );
    });

    it('should handle invalid person ID', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest({ person: 'invalid-id' });
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          artistId: NaN,
        })
      );
    });

    it('should handle multiple filter arrays', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest({
        categories: 'painting,sculpture',
        keywords: 'modern,abstract',
        artisticMovements: 'impressionism,expressionism',
        provenanceStatuses: 'unproblematic,problematic',
      });
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          categories: ['painting', 'sculpture'],
          keywords: ['modern', 'abstract'],
          artisticMovements: ['impressionism', 'expressionism'],
          provenanceStatuses: ['unproblematic', 'problematic'],
        })
      );
    });

    it('should handle empty filter arrays', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest({
        categories: '',
        keywords: '',
        artisticMovements: '',
        provenanceStatuses: '',
      });
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          categories: [''],
          keywords: [''],
          artisticMovements: [''],
          provenanceStatuses: [''],
        })
      );
    });

    it('should transform Solr artwork data correctly', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      const transformedArtwork = responseData.artworks[0];

      expect(transformedArtwork).toEqual({
        id: 12345,
        title: 'Test Artwork',
        titleDate: 'Test Artwork, 1920',
        titleFurther: 'Additional Title Info',
        date: '1920',
        dateSort: 1920,
        briefDescription: 'A beautiful test artwork',
        materialTechnique: 'Oil on canvas',
        dimensions: '100 x 80 cm',
        duration: null,
        creditline: 'Gift of Test Donor',
        inventoryKey: 'INV-001',
        objectNumber: 'OBJ-12345',
        acquisitionYear: 1985,
        personSort: 'Artist, Test',
        personList: ['Test Artist'],
        multiplePersons: false,
        categoryId: null,
        systematicId: null,
        lastModified: '2023-01-01T00:00:00Z',
        provenanceLiterature: null,
        aboutProvenance: null,
        multimediaReference: null,
        briefDescriptionSource: null,
        provenanceWithoutDate: null,
        provenanceText: 'Previous Owner 1; Previous Owner 2',
        inscription: null,
        currentLocation: 'Gallery A, Room 1',
        persons: [{ id: 123, name: 'Test Artist' }],
        personsDisplay: 'Test Artist',
        keywords: ['modern', 'oil painting'],
        movements: ['Modernism'],
        place: null,
        technique: 'Oil on canvas',
        credit: 'Gift of Test Donor',
        imageUrl: 'https://example.com/image.jpg',
        thumbnailUrl: 'https://example.com/thumb.jpg',
        extraLargeImageUrl: 'https://example.com/large.jpg',
        score: 0.95,
        encodedId: 'encoded123',
        onView: true,
        recentAcquisition: false,
        literature: ['Art Book 1', 'Art Book 2'],
        source: 'Museum Collection',
        onViewTest: true,
        groupRefs: ['Group A'],
        personDates: ['1900-1980'],
        oid: '12345',
        systematic: ['Painting'],
        category: ['Fine Arts'],
      });
    });

    it('should handle empty provenance array', async () => {
      const artworkWithoutProvenance = {
        ...mockSolrArtwork,
        provenance: [],
      };

      mockSolrClient.searchArtworks.mockResolvedValue({
        ...mockSolrResponse,
        artworks: [artworkWithoutProvenance],
      });

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(responseData.artworks[0].provenanceText).toBeNull();
    });

    it('should handle null/undefined provenance', async () => {
      const artworkWithNullProvenance = {
        ...mockSolrArtwork,
        provenance: null,
      };

      mockSolrClient.searchArtworks.mockResolvedValue({
        ...mockSolrResponse,
        artworks: [artworkWithNullProvenance],
      });

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(responseData.artworks[0].provenanceText).toBeNull();
    });

    it('should handle Solr search error', async () => {
      const searchError = new Error('Solr search failed');
      mockSolrClient.searchArtworks.mockRejectedValue(searchError);

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to search artworks');
      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: searchError },
        'Error searching artworks'
      );
    });

    it('should handle large page numbers', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest({ page: '999', pageSize: '100' });
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          pageSize: 100,
          start: 99800, // (999 - 1) * 100
        })
      );
    });

    it('should handle German language route', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = new Request('http://localhost:3000/api/de/artworks');
      const response = await GET(request);

      expect(response.status).toBe(200);
    });

    it('should handle zero results', async () => {
      const emptyResponse = {
        artworks: [],
        total: 0,
        facets: {
          categories: [],
          movements: [],
          keywords: [],
        },
      };

      mockSolrClient.searchArtworks.mockResolvedValue(emptyResponse);

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(0);
      expect(responseData.total).toBe(0);
      expect(responseData.pagination.totalPages).toBe(0);
    });

    it('should handle invalid artwork ID in Solr response', async () => {
      const invalidIdArtwork = {
        ...mockSolrArtwork,
        oid: 'invalid-number',
      };

      mockSolrClient.searchArtworks.mockResolvedValue({
        ...mockSolrResponse,
        artworks: [invalidIdArtwork],
      });

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks[0].id).toBe(0); // Default fallback
    });

    it('should handle network timeout', async () => {
      const timeoutError = new Error('Request timeout');
      timeoutError.name = 'TimeoutError';
      mockSolrClient.searchArtworks.mockRejectedValue(timeoutError);

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to search artworks');
      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: timeoutError },
        'Error searching artworks'
      );
    });

    it('should calculate total pages correctly', async () => {
      const responseWith25Items = {
        ...mockSolrResponse,
        total: 25,
      };

      mockSolrClient.searchArtworks.mockResolvedValue(responseWith25Items);

      const request = createMockRequest({ pageSize: '10' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(responseData.pagination.totalPages).toBe(3); // Math.ceil(25 / 10)
    });
  });
});
