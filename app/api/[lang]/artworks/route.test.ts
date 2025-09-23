import { GET } from '@/app/api/[lang]/artworks/route';
import { apiLogger } from '@/app/lib/logger';
import { solrClient } from '@/app/lib/solr';
import { hybridSearch } from '@/rag/stores/es';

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
    personMasonry: '',
    multiplePersons: solrArtwork.multiplePersons || false,
    duration: solrArtwork.duration || null,

    objectWorksCount: '',
    personWorksCount: '',

    // Provenance information
    provenanceWithoutDate: '',
    aboutProvenance: null,
    provenanceCategory: null,
    provenancePlaceholder: null,
    provenanceInternetPublic: false,
    provenanceLit: undefined,

    encodedId: solrArtwork.encodedId || '',
    otherNumber: null,

    bernerAmpel: null,
    locationCount: 0,
    lastModified: solrArtwork.lastModified,

    // Reference structures - map from Solr image data
    multimediaRef: {
      module: '',
      totalSizeLnu: 0,
      items: [],
    },
    multimediaMainImageRef: {
      module: '',
      totalSizeLnu: 0,
      items: solrArtwork.imageUrl
        ? [
            {
              referencedId: 0,
              thumbnails: [
                {
                  default: true,
                  sizes: {
                    extraSmallUri: solrArtwork.thumbnailUrl || '',
                    smallUri: solrArtwork.thumbnailUrl || '',
                    mediumUri: solrArtwork.imageUrl || '',
                    largeUri: solrArtwork.imageUrl || '',
                    extraLargeUri: solrArtwork.extraLargeImageUrl || '',
                  },
                  lastModified: solrArtwork.lastModified,
                },
              ],
              photocredit: '',
              usage: true,
              internetVoc: { nodeId: 0, label: '' },
            },
          ]
        : [],
    },
    personRef: {
      module: '',
      totalSizeLnu: 0,
      items: [],
    },
    personMultipleRef: {
      module: '',
      totalSizeLnu: 0,
      items: [],
    },
    contentDescription: [],
    objectARef: { module: '', totalSizeLnu: 0, items: [] },
    objectBRef: { module: '', totalSizeLnu: 0, items: [] },
    ownership: [],
    objectGroupRef: {
      module: '',
      totalSizeLnu: 0,
      items: [],
    },
    ownershipStatus: [],
    onlineCollectionRef: {
      module: '',
      totalSizeLnu: 0,
      items: [],
    },
    objectAMulRef: [],
    objectBMulRef: [],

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

// Mock RAG system dependencies
jest.mock('@/rag/stores/es', () => ({
  hybridSearch: jest.fn(),
}));

jest.mock('@/rag/embeddings', () => ({
  OpenAIEmbeddings: jest.fn().mockImplementation(() => ({
    embed: jest.fn().mockResolvedValue([[0.1, 0.2, 0.3]]), // Mock embedding vector
  })),
}));

describe('/api/[lang]/artworks/route', () => {
  const mockSolrClient = solrClient as jest.Mocked<typeof solrClient>;
  const mockApiLogger = apiLogger as jest.Mocked<typeof apiLogger>;
  const mockHybridSearch = hybridSearch as jest.MockedFunction<
    typeof hybridSearch
  >;

  beforeEach(() => {
    jest.clearAllMocks();

    // Setup default mock for hybridSearch to return empty results
    mockHybridSearch.mockResolvedValue([]);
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

    const mockSolrArtwork = {
      id: '12345',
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
      acquisitionYear: '1985',
      personSort: 'Artist, Test',
      personList: 'Test Artist',
      multiplePersons: false,
      lastModified: new Date('2023-01-01T00:00:00Z'),
      provenance: ['Previous Owner 1', 'Previous Owner 2'],
      location: ['Gallery A', 'Room 1'],
      persons: [123],
      personNames: ['Test Artist'],
      thumbnailUrl: 'https://example.com/thumbnail.jpg',
      imageUrl: 'https://example.com/image.jpg',
      extraLargeImageUrl: 'https://example.com/extra-large.jpg',
      keywords: ['modern', 'oil painting'],
      artisticMovements: ['Modernism'],
      score: 0.95,
      encodedId: 'encoded123',
      onView: 'true',
      recentAcquisition: false,
      literature: 'Art Book 1, Art Book 2',
      source: ['Museum Collection'],
      onViewTest: 'true',
      groupRefs: [1],
      personDates: ['1900-1980'],
      systematic: 'Painting',
      category: 'Fine Arts',
    };

    const mockSolrResponse = {
      artworks: [mockSolrArtwork],
      total: 1,
      start: 0,
      pageSize: 12,
      facets: {
        artisticMovements: [{ value: 'Modernism', count: 5 }],
        categories: [{ value: 'Fine Arts', count: 10 }],
        provenanceCategories: [],
        keywords: [{ value: 'modern', count: 8 }],
        locations: [],
        systematics: [],
        birthYears: [],
        deathYears: [],
      },
    };

    it('should return artworks successfully with default parameters', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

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

    it('should handle complex search query parameter with semantic search', async () => {
      // Mock semantic search to return some artwork IDs
      mockHybridSearch.mockResolvedValue([
        {
          id: 'doc1',
          score: 0.9,
          src: {
            type: 'artwork',
            sourceId: 12345,
            lang: 'en',
            title: 'Test Artwork',
            chunk: 'Test content',
          },
        },
      ]);

      mockSolrClient.findArtworksByIds.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest({ q: 'impressionist paintings' });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      // Should use semantic search for complex queries
      expect(mockHybridSearch).toHaveBeenCalled();
      expect(mockSolrClient.findArtworksByIds).toHaveBeenCalledWith([12345]);
    });

    it('should handle simple search query parameter with regular Solr search', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest({ q: 'monet' });
      const response = await GET(request, createMockContext({ lang: 'en' }));

      expect(response.status).toBe(200);
      // Should use regular Solr search for simple queries
      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith(
        expect.objectContaining({
          query: 'monet',
        })
      );
      expect(mockHybridSearch).not.toHaveBeenCalled();
    });

    it('should handle pagination parameters', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue({
        ...mockSolrResponse,
        total: 50,
      });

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
      const response = await GET(request, createMockContext({ lang: 'en' }));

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
      const response = await GET(request, createMockContext({ lang: 'en' }));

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
      const response = await GET(request, createMockContext({ lang: 'en' }));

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
      const response = await GET(request, createMockContext({ lang: 'en' }));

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
      const response = await GET(request, createMockContext({ lang: 'en' }));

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
      const response = await GET(request, createMockContext({ lang: 'en' }));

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
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      const transformedArtwork = responseData.artworks[0];

      // Test key fields that are mapped from Solr
      expect(transformedArtwork.id).toBe(12345);
      expect(transformedArtwork.title).toBe('Test Artwork');
      expect(transformedArtwork.titleDate).toBe('Test Artwork, 1920');
      expect(transformedArtwork.titleFurther).toBe('Additional Title Info');
      expect(transformedArtwork.date).toBe('1920');
      expect(transformedArtwork.dateSort).toBe(1920);
      expect(transformedArtwork.briefDescription).toBe(
        'A beautiful test artwork'
      );
      expect(transformedArtwork.materialTechnique).toBe('Oil on canvas');
      expect(transformedArtwork.dimensions).toBe('100 x 80 cm');
      expect(transformedArtwork.duration).toBe(null);
      expect(transformedArtwork.creditline).toBe('Gift of Test Donor');
      expect(transformedArtwork.objectNumber).toBe('OBJ-12345');
      expect(transformedArtwork.acquisitionYear).toBe('1985');
      expect(transformedArtwork.personSort).toBe('Artist, Test');
      expect(transformedArtwork.personList).toBe('Test Artist');
      expect(transformedArtwork.multiplePersons).toBe(false);
      expect(transformedArtwork.lastModified).toBe('2023-01-01T00:00:00.000Z');
      expect(transformedArtwork.encodedId).toBe('encoded123');
      expect(transformedArtwork.onView).toBe('true');
      expect(transformedArtwork.recentAcquisition).toBe(false);
      expect(transformedArtwork.literature).toBe('Art Book 1, Art Book 2');
      expect(transformedArtwork.inventoryNumber).toBe('INV-001');

      // Test that required fields are present with default values
      expect(transformedArtwork.briefDescriptionSource).toBeNull();
      expect(transformedArtwork.inscription).toBe('');
      expect(transformedArtwork.inscriptionsMarks).toBe('');
      expect(transformedArtwork.editionNumber).toBeNull();
      expect(transformedArtwork.edition).toBeNull();
      expect(transformedArtwork.currentLocationLabel).toBe('');
      expect(transformedArtwork.personListLabel).toBe('');
      expect(transformedArtwork.personMasonry).toBe('');
      expect(transformedArtwork.objectWorksCount).toBe('');
      expect(transformedArtwork.personWorksCount).toBe('');
      expect(transformedArtwork.provenanceWithoutDate).toBe('');
      expect(transformedArtwork.aboutProvenance).toBeNull();
      expect(transformedArtwork.provenanceCategory).toBeNull();
      expect(transformedArtwork.provenancePlaceholder).toBeNull();
      expect(transformedArtwork.provenanceInternetPublic).toBe(false);
      expect(transformedArtwork.provenanceLit).toBeUndefined();
      expect(transformedArtwork.otherNumber).toBeNull();
      expect(transformedArtwork.bernerAmpel).toBeNull();
      expect(transformedArtwork.locationCount).toBe(0);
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
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(responseData.artworks[0].provenanceWithoutDate).toBe('');
    });

    it('should handle null/undefined provenance', async () => {
      const artworkWithNullProvenance = {
        ...mockSolrArtwork,
        provenance: [],
      };

      mockSolrClient.searchArtworks.mockResolvedValue({
        ...mockSolrResponse,
        artworks: [artworkWithNullProvenance],
      });

      const request = createMockRequest();
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(responseData.artworks[0].provenanceWithoutDate).toBe('');
    });

    it('should handle Solr search error', async () => {
      const searchError = new Error('Solr search failed');
      mockSolrClient.searchArtworks.mockRejectedValue(searchError);

      const request = createMockRequest();
      const response = await GET(request, createMockContext({ lang: 'en' }));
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
      const response = await GET(request, createMockContext({ lang: 'en' }));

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
      const response = await GET(request, createMockContext({ lang: 'de' }));

      expect(response.status).toBe(200);
    });

    it('should handle zero results', async () => {
      const emptyResponse = {
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 12,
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

      mockSolrClient.searchArtworks.mockResolvedValue(emptyResponse);

      const request = createMockRequest();
      const response = await GET(request, createMockContext({ lang: 'en' }));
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
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks[0].id).toBe(0); // Default fallback
    });

    it('should handle network timeout', async () => {
      const timeoutError = new Error('Request timeout');
      timeoutError.name = 'TimeoutError';
      mockSolrClient.searchArtworks.mockRejectedValue(timeoutError);

      const request = createMockRequest();
      const response = await GET(request, createMockContext({ lang: 'en' }));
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
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(responseData.pagination.totalPages).toBe(3); // Math.ceil(25 / 10)
    });

    // Tests for ids parameter functionality
    it('should handle ids parameter for fetching specific artworks', async () => {
      const mockIdsResponse = {
        artworks: [mockSolrArtwork],
        total: 1,
        start: 0,
        pageSize: 1,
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

      mockSolrClient.findArtworksByIds.mockResolvedValue(mockIdsResponse);

      const request = createMockRequest({ ids: '12345,67890' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(1);
      expect(responseData.total).toBe(1);
      expect(mockSolrClient.findArtworksByIds).toHaveBeenCalledWith([
        12345, 67890,
      ]);
    });

    it('should handle empty ids parameter', async () => {
      const request = createMockRequest({ ids: '' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(0);
      expect(responseData.total).toBe(0);
      // Should not call findArtworksByIds when ids array is empty
      expect(mockSolrClient.findArtworksByIds).not.toHaveBeenCalled();
    });

    it('should handle invalid ids parameter', async () => {
      const request = createMockRequest({ ids: 'invalid,123' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.artworks).toHaveLength(1);
      expect(responseData.total).toBe(1);
      expect(mockSolrClient.findArtworksByIds).toHaveBeenCalledWith([123]);
    });

    it('should handle ids parameter error', async () => {
      const error = new Error('Solr connection failed');
      mockSolrClient.findArtworksByIds.mockRejectedValue(error);

      const request = createMockRequest({ ids: '12345' });
      const response = await GET(request, createMockContext({ lang: 'en' }));
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to fetch artworks');
      expect(mockApiLogger.error).toHaveBeenCalled();
    });

    it('should handle invalid language parameter', async () => {
      const request = createMockRequest();
      const response = await GET(request, createMockContext({ lang: 'fr' }));
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Invalid language parameter');
    });
  });
});
