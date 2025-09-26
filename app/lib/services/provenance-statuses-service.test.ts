import { solrClient } from '@/app/lib/solr';
import { ProvenanceStatusesService } from './provenance-statuses-service';

// Mock dependencies
jest.mock('@/app/lib/solr');
jest.mock('next/cache', () => ({
  unstable_cache: jest.fn(fn => fn),
}));
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
    debug: jest.fn(),
  },
}));

describe('ProvenanceStatusesService', () => {
  const mockSolrClient = solrClient as jest.Mocked<typeof solrClient>;

  let service: ProvenanceStatusesService;

  const mockProvenanceFacets = [
    { value: 'Provenance Research', count: 15 },
    { value: 'No Provenance Research', count: 8 },
    { value: 'Provenance Research Incomplete', count: 3 },
  ];

  const mockSolrResponse = {
    facets: {
      provenanceCategories: mockProvenanceFacets,
    },
    results: [],
    totalResults: 0,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ProvenanceStatusesService();
  });

  describe('getProvenanceStatusesWithCounts', () => {
    it('should return provenance statuses with counts from Solr', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const result = await service.getProvenanceStatusesWithCounts();

      expect(result).toHaveLength(3);
      expect(result[0]).toEqual({
        name: 'Provenance Research',
        count: 15,
      });
      expect(result[1]).toEqual({
        name: 'No Provenance Research',
        count: 8,
      });
      expect(result[2]).toEqual({
        name: 'Provenance Research Incomplete',
        count: 3,
      });
    });

    it('should sort provenance statuses by count descending, then name ascending', async () => {
      const unsortedFacets = [
        { value: 'No Provenance Research', count: 8 },
        { value: 'Provenance Research', count: 15 },
        { value: 'Provenance Research Incomplete', count: 3 },
      ];

      mockSolrClient.searchArtworks.mockResolvedValue({
        facets: {
          provenanceCategories: unsortedFacets,
        },
        results: [],
        totalResults: 0,
      });

      const result = await service.getProvenanceStatusesWithCounts();

      expect(result[0].name).toBe('Provenance Research');
      expect(result[0].count).toBe(15);
      expect(result[1].name).toBe('No Provenance Research');
      expect(result[1].count).toBe(8);
      expect(result[2].name).toBe('Provenance Research Incomplete');
      expect(result[2].count).toBe(3);
    });

    it('should return empty array when no provenance categories found', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue({
        facets: {
          provenanceCategories: [],
        },
        results: [],
        totalResults: 0,
      });

      const result = await service.getProvenanceStatusesWithCounts();

      expect(result).toEqual([]);
    });

    it('should handle missing provenance categories facet', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue({
        facets: {},
        results: [],
        totalResults: 0,
      });

      await expect(service.getProvenanceStatusesWithCounts()).rejects.toThrow(
        'Failed to fetch provenance statuses with counts'
      );
    });

    it('should handle Solr client errors', async () => {
      const solrError = new Error('Solr connection failed');
      mockSolrClient.searchArtworks.mockRejectedValue(solrError);

      await expect(service.getProvenanceStatusesWithCounts()).rejects.toThrow(
        'Failed to fetch provenance statuses with counts'
      );
    });

    it('should call Solr with correct parameters', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      await service.getProvenanceStatusesWithCounts();

      expect(mockSolrClient.searchArtworks).toHaveBeenCalledWith({
        query: '*:*',
        pageSize: 0,
      });
    });

    it('should handle ties in count sorting by name', async () => {
      const tiedCountFacets = [
        { value: 'Status B', count: 5 },
        { value: 'Status A', count: 5 },
        { value: 'Status C', count: 10 },
      ];

      mockSolrClient.searchArtworks.mockResolvedValue({
        facets: {
          provenanceCategories: tiedCountFacets,
        },
        results: [],
        totalResults: 0,
      });

      const result = await service.getProvenanceStatusesWithCounts();

      expect(result[0].name).toBe('Status C');
      expect(result[0].count).toBe(10);
      expect(result[1].name).toBe('Status A');
      expect(result[1].count).toBe(5);
      expect(result[2].name).toBe('Status B');
      expect(result[2].count).toBe(5);
    });
  });
});
