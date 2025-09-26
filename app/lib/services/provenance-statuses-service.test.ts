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
    {
      value: 'Das Werk ist nach 1945 entstanden. Es handelt sich nicht um NS-Raubkunst.',
      count: 195,
    },
    { value: 'Hinweise auf NS-Raubkunst', count: 46 },
    { value: 'NS-Raubkunst', count: 14 },
    { value: 'keine Hinweise auf NS-Raubkunst', count: 133 },
    { value: 'keine NS-Raubkunst', count: 253 },
  ];

  const mockSolrResponse = {
    artworks: [],
    total: 0,
    start: 0,
    pageSize: 0,
    facets: {
      artisticMovements: [],
      categories: [],
      provenanceCategories: mockProvenanceFacets,
      keywords: [],
      locations: [],
      systematics: [],
      birthYears: [],
      deathYears: [],
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ProvenanceStatusesService();
  });

  describe('getProvenanceStatusesWithCounts', () => {
    it('should return provenance statuses with counts from Solr', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse);

      const result = await service.getProvenanceStatusesWithCounts();

      expect(result).toHaveLength(5);
      expect(result[0]).toEqual({
        name: 'keine NS-Raubkunst',
        count: 253,
      });
      expect(result[1]).toEqual({
        name: 'Das Werk ist nach 1945 entstanden. Es handelt sich nicht um NS-Raubkunst.',
        count: 195,
      });
      expect(result[2]).toEqual({
        name: 'keine Hinweise auf NS-Raubkunst',
        count: 133,
      });
    });

    it('should sort provenance statuses by count descending, then name ascending', async () => {
      const unsortedFacets = [
        { value: 'keine Hinweise auf NS-Raubkunst', count: 133 },
        { value: 'keine NS-Raubkunst', count: 253 },
        { value: 'Hinweise auf NS-Raubkunst', count: 46 },
      ];

      mockSolrClient.searchArtworks.mockResolvedValue({
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 0,
        facets: {
          artisticMovements: [],
          categories: [],
          provenanceCategories: unsortedFacets,
          keywords: [],
          locations: [],
          systematics: [],
          birthYears: [],
          deathYears: [],
        },
      });

      const result = await service.getProvenanceStatusesWithCounts();

      expect(result[0].name).toBe('keine NS-Raubkunst');
      expect(result[0].count).toBe(253);
      expect(result[1].name).toBe('keine Hinweise auf NS-Raubkunst');
      expect(result[1].count).toBe(133);
      expect(result[2].name).toBe('Hinweise auf NS-Raubkunst');
      expect(result[2].count).toBe(46);
    });

    it('should return empty array when no provenance categories found', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue({
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 0,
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
      });

      const result = await service.getProvenanceStatusesWithCounts();

      expect(result).toEqual([]);
    });

    it('should handle missing provenance categories facet', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue({
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 0,
        facets: {
          artisticMovements: [],
          categories: [],
          keywords: [],
          locations: [],
          systematics: [],
          birthYears: [],
          deathYears: [],
        } as any, // Missing provenanceCategories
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
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 0,
        facets: {
          artisticMovements: [],
          categories: [],
          provenanceCategories: tiedCountFacets,
          keywords: [],
          locations: [],
          systematics: [],
          birthYears: [],
          deathYears: [],
        },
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
