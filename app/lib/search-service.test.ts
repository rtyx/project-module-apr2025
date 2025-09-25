import { getSearchStrategy } from '@/app/lib/query-utils';
import { searchArtworks } from '@/app/lib/search-service';
import { performSemanticSearch } from '@/app/lib/semantic-search';
import { solrClient } from '@/app/lib/solr';
import { createMockArtwork } from '@/app/lib/utils/mock-helpers';

// Mock dependencies
jest.mock('@/app/lib/solr', () => ({
  solrClient: {
    searchArtworks: jest.fn(),
    findArtworksByIds: jest.fn(),
  },
  transformSolrArtwork: jest.fn((artwork: any) => ({
    id: artwork.id,
    title: artwork.title,
  })),
}));

jest.mock('@/app/lib/semantic-search', () => ({
  performSemanticSearch: jest.fn(),
}));

jest.mock('@/app/lib/query-utils', () => ({
  getSearchStrategy: jest.fn(),
  sanitizeQuery: jest.fn((query: string) => query?.trim() || ''),
}));

describe('search-service', () => {
  const mockSolrClient = solrClient as jest.Mocked<typeof solrClient>;
  const mockPerformSemanticSearch = performSemanticSearch as jest.MockedFunction<
    typeof performSemanticSearch
  >;
  const mockGetSearchStrategy = getSearchStrategy as jest.MockedFunction<typeof getSearchStrategy>;

  const mockSolrArtwork = createMockArtwork({
    id: 12345,
    title: 'Test Artwork',
    dateSort: '1900',
    imageUrl: 'test.jpg',
  });

  const mockSolrResponse = {
    artworks: [mockSolrArtwork],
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

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('searchArtworks', () => {
    it('should use semantic search for complex queries', async () => {
      mockGetSearchStrategy.mockReturnValue('semantic');
      mockPerformSemanticSearch.mockResolvedValue({
        artworkIds: [12345],
        totalResults: 1,
      });
      mockSolrClient.findArtworksByIds.mockResolvedValue(mockSolrResponse);

      const result = await searchArtworks({
        query: 'impressionist paintings',
        page: 1,
        pageSize: 12,
        lang: 'en',
      });

      expect(mockGetSearchStrategy).toHaveBeenCalledWith('impressionist paintings');
      expect(mockPerformSemanticSearch).toHaveBeenCalledWith('impressionist paintings', {
        lang: 'en',
        maxResults: 50,
      });
      expect(mockSolrClient.findArtworksByIds).toHaveBeenCalledWith([12345]);
      expect(result.artworks).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should use Solr search for simple queries', async () => {
      mockGetSearchStrategy.mockReturnValue('solr');
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const result = await searchArtworks({
        query: 'monet',
        page: 1,
        pageSize: 12,
        lang: 'en',
      });

      expect(mockGetSearchStrategy).toHaveBeenCalledWith('monet');
      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith({
        query: 'monet',
        pageSize: 12,
        start: 0,
        lang: 'en',
      });
      expect(result.artworks).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should apply filters for semantic search results', async () => {
      mockGetSearchStrategy.mockReturnValue('semantic');
      mockPerformSemanticSearch.mockResolvedValue({
        artworkIds: [12345, 67890],
        totalResults: 2,
      });

      const artworksWithDifferentYears = [
        { ...mockSolrArtwork, id: 12345, dateSort: '1850' },
        { ...mockSolrArtwork, id: 67890, dateSort: '1950' },
      ];

      mockSolrClient.findArtworksByIds.mockResolvedValue({
        ...mockSolrResponse,
        artworks: artworksWithDifferentYears,
      });

      const result = await searchArtworks({
        query: 'impressionist paintings',
        page: 1,
        pageSize: 12,
        lang: 'en',
        dateFrom: 1900,
        dateTo: 2000,
      });

      expect(result.artworks).toHaveLength(1); // Only 1950 artwork should pass filter
      expect(result.total).toBe(1);
    });

    it('should apply image filter for semantic search results', async () => {
      mockGetSearchStrategy.mockReturnValue('semantic');
      mockPerformSemanticSearch.mockResolvedValue({
        artworkIds: [12345, 67890],
        totalResults: 2,
      });

      const artworksWithDifferentImages = [
        { ...mockSolrArtwork, id: 12345, imageUrl: 'test.jpg' },
        { ...mockSolrArtwork, id: 67890, imageUrl: null },
      ];

      mockSolrClient.findArtworksByIds.mockResolvedValue({
        ...mockSolrResponse,
        artworks: artworksWithDifferentImages,
      });

      const result = await searchArtworks({
        query: 'impressionist paintings',
        page: 1,
        pageSize: 12,
        lang: 'en',
        withImages: 'true',
      });

      expect(result.artworks).toHaveLength(1); // Only artwork with image should pass filter
      expect(result.total).toBe(1);
    });

    it('should apply artist filter for semantic search results', async () => {
      mockGetSearchStrategy.mockReturnValue('semantic');
      mockPerformSemanticSearch.mockResolvedValue({
        artworkIds: [12345, 67890],
        totalResults: 2,
      });

      const artworksWithDifferentArtists = [
        { ...mockSolrArtwork, id: 12345, persons: [123] }, // This should pass the filter
        { ...mockSolrArtwork, id: 67890, persons: [456] }, // This should be filtered out
      ];

      mockSolrClient.findArtworksByIds.mockResolvedValue({
        ...mockSolrResponse,
        artworks: artworksWithDifferentArtists,
      });

      const result = await searchArtworks({
        query: 'impressionist paintings',
        page: 1,
        pageSize: 12,
        lang: 'en',
        artistId: 123,
      });

      expect(result.artworks).toHaveLength(1); // Only artwork with artist 123 should pass filter
      expect(result.total).toBe(1);
    });

    it('should return empty result when semantic search finds no artworks', async () => {
      mockGetSearchStrategy.mockReturnValue('semantic');
      mockPerformSemanticSearch.mockResolvedValue({
        artworkIds: [],
        totalResults: 0,
      });

      const result = await searchArtworks({
        query: 'impressionist paintings',
        page: 1,
        pageSize: 12,
        lang: 'en',
      });

      expect(result.artworks).toHaveLength(0);
      expect(result.total).toBe(0);
      expect(mockSolrClient.findArtworksByIds).not.toHaveBeenCalled();
    });

    it('should handle pagination correctly', async () => {
      mockGetSearchStrategy.mockReturnValue('solr');
      const largeResponse = {
        ...mockSolrResponse,
        total: 25,
        artworks: Array.from({ length: 25 }, (_, i) => ({
          ...mockSolrArtwork,
          id: i,
        })),
      };
      mockSolrClient.searchArtworks.mockResolvedValue(largeResponse);

      const result = await searchArtworks({
        query: 'monet',
        page: 2,
        pageSize: 10,
        lang: 'en',
      });

      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith({
        query: 'monet',
        pageSize: 10,
        start: 10, // (page - 1) * pageSize = (2 - 1) * 10 = 10
        lang: 'en',
      });
      expect(result.pagination).toEqual({
        page: 2,
        limit: 10,
        total: 25,
        totalPages: 3, // Math.ceil(25 / 10) = 3
      });
    });

    it('should pass all parameters to Solr search', async () => {
      mockGetSearchStrategy.mockReturnValue('solr');
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      await searchArtworks({
        query: 'monet',
        page: 1,
        pageSize: 12,
        lang: 'en',
        dateFrom: 1900,
        dateTo: 2000,
        withImages: 'true',
        artistId: 123,
        categories: ['painting'],
        keywords: ['impressionist'],
        artisticMovements: ['impressionism'],
        provenanceStatuses: ['clear'],
      });

      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith({
        query: 'monet',
        pageSize: 12,
        start: 0,
        lang: 'en',
        dateFrom: 1900,
        dateTo: 2000,
        withImages: 'true',
        artistId: 123,
        categories: ['painting'],
        keywords: ['impressionist'],
        artisticMovements: ['impressionism'],
        provenanceStatuses: ['clear'],
      });
    });
  });
});
