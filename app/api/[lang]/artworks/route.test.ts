import { GET } from '@/app/api/[lang]/artworks/route';
import { apiLogger } from '@/app/lib/logger';
import { searchArtworks } from '@/app/lib/search-service';
import { solrClient } from '@/app/lib/solr';

// Mock Solr client and transformer
jest.mock('@/app/lib/solr', () => ({
  solrClient: {
    searchArtworks: jest.fn(),
    findArtworksByIds: jest.fn(),
  },
  transformSolrArtwork: jest.fn((solrArtwork: any) => ({
    // Core identification
    id: parseInt(solrArtwork.oid) || 0,
    onView: solrArtwork.onView || false,

    // Basic information
    title: solrArtwork.title || '',
    titleFurther: solrArtwork.titleFurther || '',
    titleDate: solrArtwork.titleDate || '',
    date: solrArtwork.date || '',
    dateSort: solrArtwork.dateSort || '',
    personSort: solrArtwork.personSort || '',

    briefDescription: solrArtwork.briefDescription || null,
    briefDescriptionSource: null,

    // Technical details
    materialTechnique: solrArtwork.materialTechnique || '',
    dimensions: solrArtwork.dimensions || '',
    creditline: solrArtwork.creditline || '',
    inscription: '',
    inscriptionsMarks: '',

    editionNumber: null,
    edition: null,

    objectNumber: solrArtwork.objectNumber || '',
    acquisitionYear: solrArtwork.acquisitionYear || '',

    literature: solrArtwork.literature || '',

    // Location and status
    currentLocationLabel: '',
    currentLocation: {
      location: solrArtwork.location?.join(', ') || '',
      text: solrArtwork.location?.join(', ') || '',
    },

    recentAcquisition: solrArtwork.recentAcquisition || false,
    personListLabel: '',
    personList: solrArtwork.personList || '',
    personNames: solrArtwork.personNames || [],
    personDates: solrArtwork.personDates || [],

    // Images
    thumbnailUrl: solrArtwork.thumbnailUrl || null,
    imageUrl: solrArtwork.imageUrl || null,
    extraLargeImageUrl: solrArtwork.extraLargeImageUrl || null,

    // Categories and classification
    category: solrArtwork.category || '',
    systematic: solrArtwork.systematic || '',
    artisticMovements: solrArtwork.artisticMovements || [],
    keywords: solrArtwork.keywords || [],
    location: solrArtwork.location || [],

    // Provenance
    provenance: solrArtwork.provenance || [],
    provenanceWithoutDate: solrArtwork.provenance?.join('; ') || '',
    source: solrArtwork.source || [],

    // Optional extras
    inventoryNumber: solrArtwork.inventoryKey || '',
  })),
}));

// Mock API logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
    info: jest.fn(),
  },
}));

// Mock search service
jest.mock('@/app/lib/search-service', () => ({
  searchArtworks: jest.fn(),
}));

describe('/api/[lang]/artworks/route', () => {
  const mockSolrClient = solrClient as jest.Mocked<typeof solrClient>;
  const mockApiLogger = apiLogger as jest.Mocked<typeof apiLogger>;
  const mockSearchArtworks = searchArtworks as jest.MockedFunction<typeof searchArtworks>;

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

    const createMockContext = (params: { lang: string }) => ({
      params: Promise.resolve(params),
    });

    const mockSearchResult = {
      artworks: [{ id: 12345, title: 'Test Artwork' }],
      total: 1,
      facets: { categories: [] },
      pagination: {
        page: 1,
        limit: 12,
        total: 1,
        totalPages: 1,
      },
    };

    it('should return artworks successfully with default parameters', async () => {
      mockSearchArtworks.mockResolvedValue(mockSearchResult);

      const request = createMockRequest();
      const response = await GET(request, createMockContext({ lang: 'en' }));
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
    });

    it('should handle complex search query parameter with semantic search', async () => {
      mockSearchArtworks.mockResolvedValue(mockSearchResult);

      const request = createMockRequest({ q: 'impressionist paintings' });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      expect(mockSearchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          query: 'impressionist paintings',
          page: 1,
          pageSize: 12,
          lang: 'en',
        })
      );
    });

    it('should handle simple search query parameter with regular Solr search', async () => {
      mockSearchArtworks.mockResolvedValue(mockSearchResult);

      const request = createMockRequest({ q: 'monet' });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      expect(mockSearchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          query: 'monet',
          page: 1,
          pageSize: 12,
          lang: 'en',
        })
      );
    });

    it('should handle pagination parameters', async () => {
      const paginatedResult = {
        ...mockSearchResult,
        pagination: {
          page: 3,
          limit: 20,
          total: 50,
          totalPages: 3,
        },
      };
      mockSearchArtworks.mockResolvedValue(paginatedResult);

      const request = createMockRequest({ page: '3', pageSize: '20' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.pagination).toEqual({
        page: 3,
        limit: 20,
        total: 50,
        totalPages: 3,
      });
      expect(mockSearchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          page: 3,
          pageSize: 20,
        })
      );
    });

    it('should handle date range filters', async () => {
      mockSearchArtworks.mockResolvedValue(mockSearchResult);

      const request = createMockRequest({ from: '1900', to: '2000' });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      expect(mockSearchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          dateFrom: 1900,
          dateTo: 2000,
        })
      );
    });

    it('should handle withImages filter', async () => {
      mockSearchArtworks.mockResolvedValue(mockSearchResult);

      const request = createMockRequest({ withImages: 'true' });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      expect(mockSearchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          withImages: 'true',
        })
      );
    });

    it('should handle person/artist filter', async () => {
      mockSearchArtworks.mockResolvedValue(mockSearchResult);

      const request = createMockRequest({ person: '123' });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      expect(mockSearchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          artistId: 123,
        })
      );
    });

    it('should handle invalid person ID', async () => {
      mockSearchArtworks.mockResolvedValue(mockSearchResult);

      const request = createMockRequest({ person: 'invalid' });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      expect(mockSearchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          artistId: NaN,
        })
      );
    });

    it('should handle multiple filter arrays', async () => {
      mockSearchArtworks.mockResolvedValue(mockSearchResult);

      const request = createMockRequest({
        categories: 'painting,sculpture',
        keywords: 'impressionist,landscape',
        artisticMovements: 'impressionism,post-impressionism',
        provenanceStatuses: 'clear,unclear',
      });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      expect(mockSearchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          categories: ['painting', 'sculpture'],
          keywords: ['impressionist', 'landscape'],
          artisticMovements: ['impressionism', 'post-impressionism'],
          provenanceStatuses: ['clear', 'unclear'],
        })
      );
    });

    it('should handle empty filter arrays', async () => {
      mockSearchArtworks.mockResolvedValue(mockSearchResult);

      const request = createMockRequest({
        categories: '',
        keywords: '',
        artisticMovements: '',
        provenanceStatuses: '',
      });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      expect(mockSearchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          categories: [''],
          keywords: [''],
          artisticMovements: [''],
          provenanceStatuses: [''],
        })
      );
    });

    it('should handle search service error', async () => {
      const searchError = new Error('Search service failed');
      mockSearchArtworks.mockRejectedValue(searchError);

      const request = createMockRequest({ q: 'monet' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to search artworks');
      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: searchError },
        'Error searching artworks'
      );
    });

    it('should handle German language route', async () => {
      mockSearchArtworks.mockResolvedValue(mockSearchResult);

      const request = createMockRequest();
      const response = await GET(request, createMockContext({ lang: 'de' }));

      expect(response.status).toBe(200);
      expect(mockSearchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          lang: 'de',
        })
      );
    });

    it('should handle invalid language parameter', async () => {
      const request = createMockRequest();
      const response = await GET(request, createMockContext({ lang: 'fr' }));
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Invalid language parameter');
      expect(responseData.message).toBe('Language must be "de" or "en"');
    });

    // Tests for ids parameter functionality
    it('should handle ids parameter for fetching specific artworks', async () => {
      const mockSolrResponse = {
        artworks: [
          {
            id: '12345',
            oid: '12345',
            title: 'Test Artwork',
            titleDate: null,
            titleFurther: null,
            date: null,
            dateSort: null,
            briefDescription: null,
            materialTechnique: null,
            dimensions: null,
            duration: null,
            creditline: null,
            inventoryKey: null,
            objectNumber: null,
            acquisitionYear: null,
            personSort: null,
            personList: null,
            multiplePersons: null,
            category: null,
            systematic: null,
            artisticMovements: [],
            keywords: [],
            location: [],
            provenance: [],
            literature: null,
            source: [],
            onView: null,
            recentAcquisition: null,
            thumbnailUrl: null,
            imageUrl: null,
            extraLargeImageUrl: null,
            lastModified: null,
            score: null,
            persons: [],
            personNames: [],
            personDates: [],
            encodedId: null,
            groupRefs: [],
            onViewTest: null,
          },
        ],
        total: 1,
        start: 0,
        pageSize: 20,
        facets: {
          artisticMovements: [],
          categories: [],
          provenanceCategories: [],
          keywords: [],
          locations: [],
          systematics: [],
          birthYears: [],
          deathYears: [],
        },
      };
      mockSolrClient.findArtworksByIds.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest({ ids: '12345,67890' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(1);
      expect(responseData.total).toBe(1);
      expect(mockSolrClient.findArtworksByIds).toHaveBeenCalledWith([12345, 67890]);
    });

    it('should handle empty ids parameter', async () => {
      const request = createMockRequest({ ids: '' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(0);
      expect(responseData.total).toBe(0);
    });

    it('should handle invalid ids parameter', async () => {
      const request = createMockRequest({ ids: 'invalid,also-invalid' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(0);
      expect(responseData.total).toBe(0);
    });

    it('should handle ids parameter error', async () => {
      const idsError = new Error('Solr search failed');
      mockSolrClient.findArtworksByIds.mockRejectedValue(idsError);

      const request = createMockRequest({ ids: '12345' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to fetch artworks');
      expect(mockApiLogger.error).toHaveBeenCalledWith(
        {
          error: 'Solr search failed',
          idsParam: '12345',
          stack: expect.any(String),
        },
        'Error fetching artworks by IDs from Solr'
      );
    });
  });
});
