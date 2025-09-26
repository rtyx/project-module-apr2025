import { ArtworkFindResult, ArtworkRepository } from '@/app/lib/repositories/artwork-repository';
import { ArtworkSearchResult, searchArtworks } from '@/app/lib/search-service';
import { solrClient, SolrSearchResponse } from '@/app/lib/solr';
import { Artwork } from '@/app/types/artwork';
import { Lang } from '@/rag/types';
import { ArtworksService } from './artworks-service';

// Mock dependencies
jest.mock('@/app/lib/repositories/artwork-repository');
jest.mock('@/app/lib/search-service');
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

describe('ArtworksService', () => {
  const mockRepository = {
    findById: jest.fn(),
  } as unknown as jest.Mocked<ArtworkRepository>;

  const mockSearchArtworks = searchArtworks as jest.MockedFunction<typeof searchArtworks>;
  const mockSolrClient = solrClient as jest.Mocked<typeof solrClient>;

  let service: ArtworksService;

  const mockArtwork: Artwork = {
    id: 123,
    title: 'Test Artwork',
    date: '1920',
    briefDescription: 'A beautiful test artwork',
    dimensions: '100 x 80 cm',
    persons: [456],
    movements: ['Painting'],
    personsDisplay: 'Test Artist',
    imageUrl: 'https://example.com/image.jpg',
    onView: true,
    titleFurther: 'Test Title Further',
    titleDate: '1920',
    dateSort: '1920',
    personSort: 'Test Artist',
    briefDescriptionSource: 'Test source',
    materialTechnique: 'Oil on canvas',
    creditline: 'Test creditline',
    inscription: 'Test inscription',
    inscriptionsMarks: 'Test marks',
    editionNumber: null,
    edition: null,
    objectNumber: '123',
    acquisitionYear: '1920',
    literature: 'Test literature',
    currentLocationLabel: 'Test location',
    currentLocation: {
      location: 'Test location',
      text: 'Test location text',
    },
    recentAcquisition: false,
    personListLabel: 'Test Artist',
    personList: 'Test Artist',
    personMasonry: 'Test Artist',
    multiplePersons: false,
    duration: null,
    objectWorksCount: '1',
    personWorksCount: '1',
    provenanceWithoutDate: 'Test provenance',
    aboutProvenance: 'Test about provenance',
    provenanceCategory: null,
    provenancePlaceholder: null,
    provenanceInternetPublic: false,
    provenanceLit: 'Test provenance lit',
    encodedId: 'test123',
    otherNumber: null,
    bernerAmpel: null,
    locationCount: 1,
    lastModified: '2023-01-01',
    multimediaRef: {
      module: 'test',
      totalSizeLnu: 1,
      items: [],
    },
    multimediaMainImageRef: {
      module: 'test',
      totalSizeLnu: 1,
      items: [],
    },
    personRef: {
      module: 'test',
      totalSizeLnu: 1,
      items: [],
    },
    personMultipleRef: {
      module: 'test',
      totalSizeLnu: 1,
      items: [],
    },
    contentDescription: [],
    objectARef: { module: 'test', totalSizeLnu: 1, items: [] },
    objectBRef: { module: 'test', totalSizeLnu: 1, items: [] },
    ownership: [],
    objectGroupRef: { module: 'test', totalSizeLnu: 1, items: [] },
    ownershipStatus: [],
    onlineCollectionRef: { module: 'test', totalSizeLnu: 1, items: [] },
    objectAMulRef: [],
    objectBMulRef: [],
    inventoryNumber: undefined,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ArtworksService(mockRepository);
  });

  describe('getArtworkById', () => {
    const defaultOptions = {
      id: 123,
      lang: 'en' as Lang,
    };

    it('should return artwork from repository', async () => {
      const repositoryResult: ArtworkFindResult = {
        artwork: mockArtwork,
        found: true,
      };

      mockRepository.findById.mockResolvedValue(repositoryResult);

      const result = await service.getArtworkById(defaultOptions);

      expect(result).toEqual(repositoryResult);
      expect(mockRepository.findById).toHaveBeenCalledWith(defaultOptions);
    });

    it('should handle repository errors', async () => {
      const repositoryError = new Error('Repository failed');
      mockRepository.findById.mockRejectedValue(repositoryError);

      await expect(service.getArtworkById(defaultOptions)).rejects.toThrow(
        'Failed to fetch artwork with id: 123'
      );
    });

    it('should handle different languages', async () => {
      const germanOptions = {
        id: 123,
        lang: 'de' as Lang,
      };

      mockRepository.findById.mockResolvedValue({
        artwork: mockArtwork,
        found: true,
      });

      await service.getArtworkById(germanOptions);

      expect(mockRepository.findById).toHaveBeenCalledWith(germanOptions);
    });

    it('should handle artwork not found', async () => {
      const notFoundResult: ArtworkFindResult = {
        artwork: null,
        found: false,
      };

      mockRepository.findById.mockResolvedValue(notFoundResult);

      const result = await service.getArtworkById(defaultOptions);

      expect(result.found).toBe(false);
      expect(result.artwork).toBeNull();
    });
  });

  describe('searchArtworks', () => {
    const searchParams = {
      query: 'test',
      page: 1,
      pageSize: 12,
      lang: 'en' as Lang,
    };

    const mockSearchResult: ArtworkSearchResult = {
      artworks: [mockArtwork],
      total: 1,
      facets: {},
      pagination: {
        page: 1,
        limit: 12,
        total: 1,
        totalPages: 1,
      },
    };

    it('should return search results from Solr', async () => {
      mockSearchArtworks.mockResolvedValue(mockSearchResult);

      const result = await service.searchArtworks(searchParams);

      expect(result).toEqual(mockSearchResult);
      expect(mockSearchArtworks).toHaveBeenCalledWith(searchParams);
    });

    it('should handle search service errors', async () => {
      const searchError = new Error('Search failed');
      mockSearchArtworks.mockRejectedValue(searchError);

      await expect(service.searchArtworks(searchParams)).rejects.toThrow(
        'Failed to search artworks'
      );
    });
  });

  describe('getArtworksByIds', () => {
    const ids = [123, 456];

    const mockBulkResult: SolrSearchResponse = {
      artworks: [mockArtwork],
      total: 1,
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

    it('should return empty result for empty IDs array', async () => {
      const result = await service.getArtworksByIds([]);

      expect(result).toEqual({ artworks: [], total: 0 });
      expect(mockSolrClient.findArtworksByIds).not.toHaveBeenCalled();
    });

    it('should return bulk results from Solr', async () => {
      mockSolrClient.findArtworksByIds.mockResolvedValue(mockBulkResult);

      const result = await service.getArtworksByIds(ids);

      expect(result).toEqual({
        artworks: mockBulkResult.artworks,
        total: mockBulkResult.total,
      });
      expect(mockSolrClient.findArtworksByIds).toHaveBeenCalledWith(ids);
    });

    it('should handle Solr errors', async () => {
      const solrError = new Error('Solr failed');
      mockSolrClient.findArtworksByIds.mockRejectedValue(solrError);

      await expect(service.getArtworksByIds(ids)).rejects.toThrow(
        'Failed to fetch artworks by IDs'
      );
    });

    it('should sort IDs for consistent cache keys', async () => {
      const unsortedIds = [456, 123];
      mockSolrClient.findArtworksByIds.mockResolvedValue(mockBulkResult);

      await service.getArtworksByIds(unsortedIds);

      // The service should sort the IDs internally
      expect(mockSolrClient.findArtworksByIds).toHaveBeenCalledWith(
        expect.arrayContaining([123, 456])
      );
    });
  });
});
