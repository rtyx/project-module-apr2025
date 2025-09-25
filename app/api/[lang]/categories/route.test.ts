import { GET } from '@/app/api/[lang]/categories/route';
import { solrClient, SolrSearchResponse } from '@/app/lib/solr';

// Mock Solr client
jest.mock('@/app/lib/solr', () => ({
  solrClient: {
    searchArtworks: jest.fn(),
  },
}));

// Mock the logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
  },
}));

const mockSolrClient = solrClient as jest.Mocked<typeof solrClient>;

describe('/api/[lang]/categories API Route', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Successful categories retrieval', () => {
    it('should return categories from Solr facets with proper formatting', async () => {
      const mockSolrResponse: SolrSearchResponse = {
        facets: {
          artisticMovements: [],
          provenanceCategories: [],
          keywords: [],
          locations: [],
          systematics: [],
          birthYears: [],
          deathYears: [],
          categories: [
            { value: 'Painting', count: 150 },
            { value: 'Sculpture', count: 75 },
            { value: 'Mixed Media & Installation', count: 30 },
          ],
        },
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 1,
      };

      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({
        data: [
          { id: 'Painting', name: 'Painting', count: 150 },
          { id: 'Sculpture', name: 'Sculpture', count: 75 },
          { id: 'Mixed Media & Installation', name: 'Mixed Media & Installation', count: 30 },
        ],
      });

      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith({
        pageSize: 1,
        start: 0,
      });
    });

    it('should handle empty categories list', async () => {
      const mockSolrResponse: SolrSearchResponse = {
        facets: {
          categories: [],
          artisticMovements: [],
          provenanceCategories: [],
          keywords: [],
          locations: [],
          systematics: [],
          birthYears: [],
          deathYears: [],
        },
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 1,
      };

      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ data: [] });
    });
  });

  describe('Caching and headers', () => {
    it('should set appropriate cache headers and ETag', async () => {
      const mockSolrResponse: SolrSearchResponse = {
        facets: {
          categories: [{ value: 'Test Category', count: 1 }],
          artisticMovements: [],
          provenanceCategories: [],
          keywords: [],
          locations: [],
          systematics: [],
          birthYears: [],
          deathYears: [],
        },
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 1,
      };

      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const response = await GET();

      expect(response.headers.get('Cache-Control')).toBe('public, max-age=3600, s-maxage=7200');
      expect(response.headers.get('ETag')).toMatch(/^categories-\d+$/);
    });
  });

  describe('Error handling', () => {
    it('should return 500 when Solr search fails', async () => {
      mockSolrClient.searchArtworks.mockRejectedValue(new Error('Solr connection failed'));

      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Failed to fetch categories' });
    });

    it('should return 500 when Solr returns invalid response structure', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue({
        facets: null,
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 1,
      } as any);

      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Failed to fetch categories' });
    });
  });

  describe('Edge cases', () => {
    it('should handle categories with various data types and edge cases', async () => {
      const mockSolrResponse: SolrSearchResponse = {
        facets: {
          categories: [
            { value: 'Valid Category', count: 10 },
            { value: undefined as unknown as string, count: 5 },
            { value: null as unknown as string, count: 3 },
            { value: '', count: 2 },
            { value: 'A'.repeat(100), count: 1 }, // Long name
          ],
          artisticMovements: [],
          provenanceCategories: [],
          keywords: [],
          locations: [],
          systematics: [],
          birthYears: [],
          deathYears: [],
        },
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 1,
      };

      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.data).toEqual([
        { id: 'Valid Category', name: 'Valid Category', count: 10 },
        { id: undefined, name: undefined, count: 5 },
        { id: null, name: null, count: 3 },
        { id: '', name: '', count: 2 },
        { id: 'A'.repeat(100), name: 'A'.repeat(100), count: 1 },
      ]);
    });
  });
});
