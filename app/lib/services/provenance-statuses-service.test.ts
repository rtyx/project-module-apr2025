import { solrClient } from '@/app/lib/solr';
import { ProvenanceStatusesService } from './provenance-statuses-service';

// Mock dependencies
jest.mock('@/app/lib/solr');
jest.mock('next/cache', () => ({
  unstable_cache: jest.fn(fn => fn),
  revalidateTag: jest.fn(),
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

  const mockSolrResponse = {
    facets: {
      provenanceCategories: [
        { value: 'Clear', count: 25 },
        { value: 'Unclear', count: 18 },
        { value: 'Under Investigation', count: 5 },
      ],
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ProvenanceStatusesService();
  });

  describe('getProvenanceStatusesWithCounts', () => {
    it('should return provenance statuses with counts from Solr', async () => {
      mockSolrClient.searchArtworks.mockResolvedValue(mockSolrResponse as any);

      const result = await service.getProvenanceStatusesWithCounts();

      expect(result).toEqual([
        { name: 'Clear', count: 25 },
        { name: 'Unclear', count: 18 },
        { name: 'Under Investigation', count: 5 },
      ]);
    });

    it('should handle Solr client errors', async () => {
      mockSolrClient.searchArtworks.mockRejectedValue(new Error('Solr error'));

      await expect(service.getProvenanceStatusesWithCounts()).rejects.toThrow(
        'Failed to fetch provenance statuses with counts'
      );
    });
  });
});
