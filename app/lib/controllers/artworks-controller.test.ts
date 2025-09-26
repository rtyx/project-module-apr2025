import { ArtworksService } from '@/app/lib/services/artworks-service';
import { validateLanguage } from '@/app/lib/validators';
import { Artwork } from '@/app/types/artwork';
import { NextRequest } from 'next/server';
import { ArtworksController } from './artworks-controller';

// Mock dependencies
jest.mock('@/app/lib/services/artworks-service');
jest.mock('@/app/lib/validators');

describe('ArtworksController', () => {
  const mockService = {
    getArtworkById: jest.fn(),
    searchArtworks: jest.fn(),
    getArtworksByIds: jest.fn(),
  } as unknown as jest.Mocked<ArtworksService>;

  const mockValidateLanguage = validateLanguage as jest.MockedFunction<typeof validateLanguage>;

  let controller: ArtworksController;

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

  const createMockRequest = (url = 'http://localhost:3000/api/en/artworks/123') => {
    return new NextRequest(url);
  };

  beforeEach(() => {
    controller = new ArtworksController(mockService);
    jest.clearAllMocks();
    mockValidateLanguage.mockReturnValue(null);
  });

  describe('getArtworkById', () => {
    it('should return artwork successfully', async () => {
      mockService.getArtworkById.mockResolvedValue({
        artwork: mockArtwork,
        found: true,
      });

      const response = await controller.getArtworkById('123', 'en');
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toEqual({ data: mockArtwork });
    });

    it('should handle artwork not found', async () => {
      mockService.getArtworkById.mockResolvedValue({
        artwork: null,
        found: false,
      });

      const response = await controller.getArtworkById('999', 'en');
      const responseData = await response.json();

      expect(response.status).toBe(404);
      expect(responseData.error).toBe('Artwork not found');
    });

    it('should handle service errors', async () => {
      const serviceError = new Error('Service failed');
      mockService.getArtworkById.mockRejectedValue(serviceError);

      const response = await controller.getArtworkById('123', 'en');
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Internal server error');
    });
  });

  describe('searchArtworks', () => {
    const mockSearchResult = {
      artworks: [mockArtwork],
      total: 1,
      facets: {},
      pagination: {
        page: 1,
        pageSize: 12,
        totalPages: 1,
      },
    };

    it('should handle search request successfully', async () => {
      const request = createMockRequest('http://localhost:3000/api/en/artworks?q=test&page=1');
      mockService.searchArtworks.mockResolvedValue(mockSearchResult);

      const response = await controller.searchArtworks(request, 'en');
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data.artworks).toEqual([mockArtwork]);
      expect(responseData.data.total).toBe(1);
    });

    it('should handle bulk artwork request by IDs', async () => {
      const request = createMockRequest('http://localhost:3000/api/en/artworks?ids=123,456');
      const bulkResult = {
        artworks: [mockArtwork],
        total: 1,
      };

      mockService.getArtworksByIds.mockResolvedValue(bulkResult);

      const response = await controller.searchArtworks(request, 'en');
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toEqual(bulkResult);
    });

    it('should handle service errors', async () => {
      const request = createMockRequest();
      const serviceError = new Error('Search service failed');
      mockService.searchArtworks.mockRejectedValue(serviceError);

      const response = await controller.searchArtworks(request, 'en');
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Internal server error');
    });
  });
});
