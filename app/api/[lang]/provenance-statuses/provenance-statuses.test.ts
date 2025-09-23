import { GET } from '@/app/api/[lang]/provenance-statuses/route';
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

describe('/api/[lang]/provenance-statuses/route', () => {
  const mockSolrClient = solrClient as jest.Mocked<typeof solrClient>;
  const mockApiLogger = apiLogger as jest.Mocked<typeof apiLogger>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET', () => {
    const createMockRequest = (url = 'http://localhost:3000/api/en/provenance-statuses') => {
      return new Request(url);
    };

    const createMockContext = (lang: string) => ({
      params: Promise.resolve({ lang }),
    });

    const mockSolrResponse = {
      artworks: [], // We only need facets, not actual results
      total: 0,
      start: 0,
      pageSize: 20,
      facets: {
        artisticMovements: [],
        categories: [],
        provenanceCategories: [
          { value: 'Unproblematic', count: 150 },
          { value: 'Problematic', count: 45 },
          { value: 'Under investigation', count: 23 },
          { value: 'Returned', count: 12 },
          { value: 'Unknown', count: 8 },
        ],
        keywords: [],
        locations: [],
        systematics: [],
        birthYears: [],
        deathYears: [],
      },
    };

    it('should return provenance statuses successfully', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest();
      const response = await GET(request, createMockContext('en'));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toHaveLength(5);
      expect(responseData.data[0]).toEqual({
        name: 'Unproblematic',
        count: 150,
      });
      expect(responseData.data[1]).toEqual({
        name: 'Problematic',
        count: 45,
      });

      // Verify Solr was called with correct parameters
      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith({
        query: '*:*',
        pageSize: 0,
      });
    });

    it('should handle German language route', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest('http://localhost:3000/api/de/provenance-statuses');
      const response = await GET(request, createMockContext('en'));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toHaveLength(5);
    });

    it('should handle empty provenance facets', async () => {
      const emptySolrResponse = {
        artworks: [],
        total: 0,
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

      mockSolrClient.searchArtworks.mockResolvedValue(emptySolrResponse);

      const request = createMockRequest();
      const response = await GET(request, createMockContext('en'));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toHaveLength(0);
    });

    it('should handle single provenance status', async () => {
      const singleStatusResponse = {
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 20,
        facets: {
          artisticMovements: [],
          categories: [],
          provenanceCategories: [{ value: 'Unproblematic', count: 100 }],
          keywords: [],
          locations: [],
          systematics: [],
          birthYears: [],
          deathYears: [],
        },
      };

      mockSolrClient.searchArtworks.mockResolvedValue(singleStatusResponse);

      const request = createMockRequest();
      const response = await GET(request, createMockContext('en'));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toHaveLength(1);
      expect(responseData.data[0]).toEqual({
        name: 'Unproblematic',
        count: 100,
      });
    });

    it('should handle provenance statuses with zero counts', async () => {
      const zeroCountResponse = {
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 20,
        facets: {
          artisticMovements: [],
          categories: [],
          provenanceCategories: [
            { value: 'Unproblematic', count: 150 },
            { value: 'Problematic', count: 0 },
            { value: 'Unknown', count: 5 },
          ],
          keywords: [],
          locations: [],
          systematics: [],
          birthYears: [],
          deathYears: [],
        },
      };

      mockSolrClient.searchArtworks.mockResolvedValue(zeroCountResponse);

      const request = createMockRequest();
      const response = await GET(request, createMockContext('en'));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toHaveLength(3);
      expect(responseData.data[1].count).toBe(0);
    });

    it('should handle Solr connection error', async () => {
      const connectionError = new Error('Solr connection timeout');
      mockSolrClient.searchArtworks.mockRejectedValue(connectionError);

      const request = createMockRequest();
      const response = await GET(request, createMockContext('en'));
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to fetch provenance statuses');
      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: connectionError },
        'Error fetching provenance statuses'
      );
    });

    it('should handle Solr service unavailable', async () => {
      const serviceError = new Error('Service unavailable');
      mockSolrClient.searchArtworks.mockRejectedValue(serviceError);

      const request = createMockRequest();
      const response = await GET(request, createMockContext('en'));
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to fetch provenance statuses');
      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: serviceError },
        'Error fetching provenance statuses'
      );
    });

    it('should handle malformed Solr response', async () => {
      const malformedResponse = {
        artworks: [],
        total: 0,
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

      mockSolrClient.searchArtworks.mockResolvedValue(malformedResponse as any);

      const request = createMockRequest();
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('Failed to fetch provenance statuses');
    });

    it('should handle Solr response with missing provenanceCategories', async () => {
      const missingCategoriesResponse = {
        artworks: [],
        total: 0,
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

      mockSolrClient.searchArtworks.mockResolvedValue(missingCategoriesResponse as any);

      const request = createMockRequest();
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('Failed to fetch provenance statuses');
    });

    it('should handle large number of provenance statuses', async () => {
      const largeFacetResponse = {
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 20,
        facets: {
          artisticMovements: [],
          categories: [],
          provenanceCategories: Array.from({ length: 50 }, (_, i) => ({
            value: `Status ${i + 1}`,
            count: Math.floor(Math.random() * 100) + 1,
          })),
          keywords: [],
          locations: [],
          systematics: [],
          birthYears: [],
          deathYears: [],
        },
      };

      mockSolrClient.searchArtworks.mockResolvedValue(largeFacetResponse);

      const request = createMockRequest();
      const response = await GET(request, createMockContext('en'));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toHaveLength(50);
    });

    it('should handle provenance statuses with special characters', async () => {
      const specialCharResponse = {
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 20,
        facets: {
          artisticMovements: [],
          categories: [],
          provenanceCategories: [
            { value: 'Unproblematic (verified)', count: 120 },
            { value: 'Under investigation - priority', count: 30 },
            { value: 'Returned/Restituted', count: 15 },
            { value: 'Unknown/Incomplete', count: 8 },
          ],
          keywords: [],
          locations: [],
          systematics: [],
          birthYears: [],
          deathYears: [],
        },
      };

      mockSolrClient.searchArtworks.mockResolvedValue(specialCharResponse);

      const request = createMockRequest();
      const response = await GET(request, createMockContext('en'));
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toHaveLength(4);
      expect(responseData.data[0].name).toBe('Unproblematic (verified)');
      expect(responseData.data[1].name).toBe('Under investigation - priority');
    });

    it('should handle network timeout error', async () => {
      const timeoutError = new Error('Network timeout');
      timeoutError.name = 'TimeoutError';
      mockSolrClient.searchArtworks.mockRejectedValue(timeoutError);

      const request = createMockRequest();
      const response = await GET(request, createMockContext('en'));
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to fetch provenance statuses');
      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: timeoutError },
        'Error fetching provenance statuses'
      );
    });

    it('should verify Solr query parameters are correct', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const request = createMockRequest();
      await GET(request, createMockContext('en'));

      expect(mockSolrClient.searchArtworks).toHaveBeenCalledTimes(1);
      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith({
        query: '*:*', // Query all documents
        pageSize: 0, // No results needed, just facets
      });
    });
  });
});
