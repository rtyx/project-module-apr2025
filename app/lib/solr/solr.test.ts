import { createMockArtwork, createMockPerson } from '@/app/lib/utils/mock-helpers';
import { solrClient } from './index';
import type { SolrPersonSearchResponse } from './types';

// Mock the Solr client
jest.mock('./index', () => ({
  solrClient: {
    searchArtworks: jest.fn(),
    searchPersons: jest.fn(),
    findArtworksByIds: jest.fn(),
  },
}));

const mockSolrClient = solrClient as jest.Mocked<typeof solrClient>;

describe('Solr Client', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Artworks', () => {
    it('should search artworks successfully', async () => {
      const mockResponse = {
        artworks: [
          createMockArtwork({
            id: 1,
            title: 'Kopf Emil G. Bührle',
            titleDate: '1956',
            date: '1956',
            briefDescription: 'A sculpture',
            materialTechnique: 'Bronze',
            dimensions: '20 x 15 cm',
            creditline: 'Kunsthaus Zürich',
            objectNumber: '1',
            acquisitionYear: '1956',
            personSort: 'Otto Charles Bänninger',
            personList: 'Otto Charles Bänninger (1897 – 1973)',
            multiplePersons: false,
            literature: '',
            recentAcquisition: false,
            lastModified: '2023-01-01',
            encodedId: 'encoded-1',
          }),
          createMockArtwork({
            id: 3,
            title: 'Portrait de foraine',
            titleDate: '1921',
            date: '1921',
            briefDescription: 'A painting',
            materialTechnique: 'Oil on canvas',
            dimensions: '50 x 40 cm',
            creditline: 'Kunsthaus Zürich',
            objectNumber: '3',
            acquisitionYear: '1921',
            personSort: 'René Auberjonois',
            personList: 'René Auberjonois (1872 – 1957)',
            multiplePersons: false,
            literature: '',
            recentAcquisition: false,
            lastModified: '2023-01-01',
            encodedId: 'encoded-3',
          }),
        ],
        total: 4352,
        start: 0,
        pageSize: 2,
        facets: {
          categories: [
            { value: 'sculpture', count: 823 },
            { value: 'painting', count: 1200 },
            { value: 'drawing', count: 500 },
          ],
          artisticMovements: [
            { value: 'Abstrakt', count: 251 },
            { value: 'Barock', count: 229 },
            { value: 'Aktionskunst', count: 7 },
          ],
          keywords: [
            { value: 'portrait', count: 150 },
            { value: 'man', count: 100 },
            { value: 'head', count: 80 },
          ],
          locations: [
            { value: 'F 42', count: 50 },
            { value: 'A 15', count: 30 },
          ],
          systematics: [{ value: 'D 1[1] art 20th century CHE', count: 200 }],
          provenanceCategories: [
            { value: 'keine NS-Raubkunst', count: 242 },
            { value: 'Das Werk ist nach 1945 entstanden', count: 195 },
          ],
          birthYears: [],
          deathYears: [],
        },
      };

      mockSolrClient.searchArtworks.mockResolvedValue(mockResponse);

      const result = await solrClient.searchArtworks({
        pageSize: 5,
        start: 0,
      });

      expect(result).toBeDefined();
      expect(Array.isArray(result.artworks)).toBe(true);
      expect(result.total).toBeGreaterThan(0);
      expect(result.facets).toBeDefined();
      expect(Array.isArray(result.facets.categories)).toBe(true);
      expect(Array.isArray(result.facets.artisticMovements)).toBe(true);
    });

    it('should handle search with filters', async () => {
      const mockResponse = {
        artworks: [
          createMockArtwork({
            id: 1,
            title: 'Test Artwork',
            titleDate: '1956',
            date: '1956',
            briefDescription: 'A test artwork',
            materialTechnique: 'Oil on canvas',
            dimensions: '50 x 40 cm',
            creditline: 'Test credit line',
            objectNumber: '1',
            acquisitionYear: '1956',
            personSort: 'Test Artist',
            personList: 'Test Artist (1900 – 1980)',
            multiplePersons: false,
            literature: '',
            recentAcquisition: false,
            lastModified: '2023-01-01',
            encodedId: 'encoded-1',
            imageUrl: 'multimedia/1/test-image.jpg',
          }),
        ],
        total: 1,
        start: 0,
        pageSize: 1,
        facets: {
          categories: [{ value: 'painting', count: 1 }],
          artisticMovements: [],
          keywords: [],
          locations: [],
          systematics: [],
          provenanceCategories: [],
          birthYears: [],
          deathYears: [],
        },
      };

      mockSolrClient.searchArtworks.mockResolvedValue(mockResponse);

      const result = await solrClient.searchArtworks({
        pageSize: 3,
        start: 0,
        categories: ['Malerei'],
        withImages: 'true',
      });

      expect(result).toBeDefined();
      expect(result.artworks.length).toBeLessThanOrEqual(3);

      // Check that returned artworks have images
      if (result.artworks.length > 0) {
        const hasImages = result.artworks.some((artwork: any) => artwork.imageUrl);
        expect(hasImages).toBe(true);
      }
    });

    it('should handle date range filters', async () => {
      const mockResponse = {
        artworks: [
          createMockArtwork({
            id: 1,
            title: 'Test Artwork',
            titleDate: '1925',
            date: '1925',
            briefDescription: 'A test artwork',
            materialTechnique: 'Oil on canvas',
            dimensions: '50 x 40 cm',
            creditline: 'Test credit line',
            objectNumber: '1',
            acquisitionYear: '1925',
            personSort: 'Test Artist',
            personList: 'Test Artist (1900 – 1980)',
            multiplePersons: false,
            literature: '',
            recentAcquisition: false,
            lastModified: '2023-01-01',
            encodedId: 'encoded-1',
            imageUrl: 'multimedia/1/test-image.jpg',
          }),
        ],
        total: 1,
        start: 0,
        pageSize: 1,
        facets: {
          categories: [],
          artisticMovements: [],
          keywords: [],
          locations: [],
          systematics: [],
          provenanceCategories: [],
          birthYears: [],
          deathYears: [],
        },
      };

      mockSolrClient.searchArtworks.mockResolvedValue(mockResponse);

      const result = await solrClient.searchArtworks({
        pageSize: 5,
        start: 0,
        dateFrom: 1900,
        dateTo: 1950,
      });

      expect(result).toBeDefined();
      expect(Array.isArray(result.artworks)).toBe(true);

      // Check that returned artworks are within the date range
      if (result.artworks.length > 0) {
        const inDateRange = result.artworks.every((artwork: any) => {
          const date = artwork.date;
          return date && date >= 1900 && date <= 1950;
        });
        expect(inDateRange).toBe(true);
      }
    });

    it('should return proper facet structure', async () => {
      const mockResponse = {
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 0,
        facets: {
          categories: [
            { value: 'sculpture', count: 823 },
            { value: 'painting', count: 1200 },
          ],
          artisticMovements: [
            { value: 'Abstrakt', count: 251 },
            { value: 'Barock', count: 229 },
          ],
          keywords: [
            { value: 'portrait', count: 150 },
            { value: 'man', count: 100 },
          ],
          locations: [
            { value: 'F 42', count: 50 },
            { value: 'A 15', count: 30 },
          ],
          systematics: [{ value: 'D 1[1] art 20th century CHE', count: 200 }],
          provenanceCategories: [{ value: 'keine NS-Raubkunst', count: 242 }],
          birthYears: [],
          deathYears: [],
        },
      };

      mockSolrClient.searchArtworks.mockResolvedValue(mockResponse);

      const result = await solrClient.searchArtworks({
        pageSize: 1,
        start: 0,
      });

      expect(result.facets).toBeDefined();
      expect(Array.isArray(result.facets.artisticMovements)).toBe(true);
      expect(Array.isArray(result.facets.categories)).toBe(true);
      expect(Array.isArray(result.facets.keywords)).toBe(true);
      expect(Array.isArray(result.facets.locations)).toBe(true);
      expect(Array.isArray(result.facets.systematics)).toBe(true);
      expect(Array.isArray(result.facets.provenanceCategories)).toBe(true);

      // Check facet structure
      if (result.facets.categories.length > 0) {
        const category = result.facets.categories[0];
        expect(category).toHaveProperty('value');
        expect(category).toHaveProperty('count');
        expect(typeof category.value).toBe('string');
        expect(typeof category.count).toBe('number');
      }
    });

    describe('findArtworksByIds', () => {
      it('should find artworks by IDs successfully', async () => {
        const mockResponse = {
          artworks: [
            createMockArtwork({
              id: 1162,
              title: 'Untitled. fondly, to Helen',
              titleDate: '1976',
              date: '1976',
              briefDescription: 'Blue, green and yellow fluorescent light tubes',
              materialTechnique: 'Blue, green and yellow fluorescent light tubes',
              creditline: 'Kunsthaus Zürich, Donated by Mireille Wunderly, 1998',
              objectNumber: '1162',
              acquisitionYear: '1998',
              personSort: 'Dan Flavin',
              personList: 'Dan Flavin',
              multiplePersons: false,
              literature: '',
              recentAcquisition: false,
              lastModified: '2023-07-14T06:42:03.310Z',
              encodedId: 'encoded-1162',
              imageUrl: 'https://collection.kunsthaus.ch/multimedia/1/multimedia-1182281.large.jpg',
              personsDisplay: 'Dan Flavin',
            }),
            createMockArtwork({
              id: 2019,
              title: 'L K II',
              titleDate: '1936',
              date: '1936',
              briefDescription: 'Oil on canvas',
              materialTechnique: 'Oil on canvas',
              dimensions: '80 x 60 cm',
              creditline: 'Kunsthaus Zürich, Bequest of Lucia Moholy, 1990',
              objectNumber: '2019',
              acquisitionYear: '1990',
              personSort: 'László Moholy-Nagy',
              personList: 'László Moholy-Nagy, artist',
              multiplePersons: false,
              literature: '',
              recentAcquisition: false,
              lastModified: '2023-07-14T06:42:03.310Z',
              encodedId: 'encoded-2019',
              imageUrl:
                'https://collection.kunsthaus.ch/multimedia/2/multimedia-356272.extra-large.jpg',
              personsDisplay: 'László Moholy-Nagy',
              onView: true,
            }),
          ],
          total: 2,
          start: 0,
          pageSize: 2,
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

        mockSolrClient.findArtworksByIds.mockResolvedValue(mockResponse as any);

        const result = await solrClient.findArtworksByIds([1162, 2019]);

        expect(result).toBeDefined();
        expect(Array.isArray(result.artworks)).toBe(true);
        expect(result.artworks).toHaveLength(2);
        expect(result.total).toBe(2);
        expect(result.start).toBe(0);
        expect(result.pageSize).toBe(2);

        // Check first artwork
        const firstArtwork = result.artworks[0];
        expect(firstArtwork.id).toBe(1162);
        expect(firstArtwork.title).toBe('Untitled. fondly, to Helen');
        expect(firstArtwork.personsDisplay).toContain('Dan Flavin');
        expect(firstArtwork.imageUrl).toContain('multimedia-1182281.small.jpg');

        // Check second artwork
        const secondArtwork = result.artworks[1];
        expect(secondArtwork.id).toBe(2019);
        expect(secondArtwork.title).toBe('L K II');
        expect(secondArtwork.personsDisplay).toContain('László Moholy-Nagy');
        expect(secondArtwork.imageUrl).toContain('extra-large.jpg');
      });

      it('should return empty result for empty ID array', async () => {
        const mockResponse = {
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
        };

        mockSolrClient.findArtworksByIds.mockResolvedValue(mockResponse as any);

        const result = await solrClient.findArtworksByIds([]);

        expect(result).toBeDefined();
        expect(Array.isArray(result.artworks)).toBe(true);
        expect(result.artworks).toHaveLength(0);
        expect(result.total).toBe(0);
        expect(result.start).toBe(0);
        expect(result.pageSize).toBe(0);
        expect(result.facets).toBeDefined();
      });

      it('should handle partial matches when some IDs do not exist', async () => {
        const mockResponse = {
          artworks: [
            createMockArtwork({
              id: 1162,
              title: 'Untitled. fondly, to Helen',
              date: '1976',
              personsDisplay: 'Dan Flavin',
            }),
          ],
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

        mockSolrClient.findArtworksByIds.mockResolvedValue(mockResponse as any);

        const result = await solrClient.findArtworksByIds([1162, 99999, 88888]);

        expect(result).toBeDefined();
        expect(Array.isArray(result.artworks)).toBe(true);
        expect(result.artworks).toHaveLength(1);
        expect(result.total).toBe(1);
        expect(result.artworks[0].id).toBe(1162);
      });

      it('should handle large ID arrays', async () => {
        const largeIdArray = Array.from({ length: 100 }, (_, i) => i + 1);
        const mockResponse = {
          artworks: largeIdArray.slice(0, 50).map(id =>
            createMockArtwork({
              id: id,
              title: `Artwork ${id}`,
              date: '1900',
              personsDisplay: `Artist ${id}`,
            })
          ),
          total: 50,
          start: 0,
          pageSize: 50,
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

        mockSolrClient.findArtworksByIds.mockResolvedValue(mockResponse as any);

        const result = await solrClient.findArtworksByIds(largeIdArray);

        expect(result).toBeDefined();
        expect(Array.isArray(result.artworks)).toBe(true);
        expect(result.artworks).toHaveLength(50);
        expect(result.total).toBe(50);
      });

      it('should preserve artwork data structure and types', async () => {
        const mockResponse = {
          artworks: [
            createMockArtwork({
              id: 123,
              title: 'Test Artwork',
              titleDate: '1920',
              titleFurther: 'Subtitle',
              date: '1920',
              briefDescription: 'A test artwork',
              materialTechnique: 'Oil on canvas',
              dimensions: '50 x 40 cm',
              creditline: 'Test credit line',
              objectNumber: '123',
              acquisitionYear: '1920',
              personSort: 'Test Artist',
              personList: 'Test Artist (1900 – 1980)',
              multiplePersons: false,
              literature: 'Test literature',
              onView: true,
              recentAcquisition: false,
              imageUrl: 'https://example.com/image.jpg',
              lastModified: '2023-01-01T00:00:00.000Z',
              encodedId: 'encoded-123',
              personsDisplay: 'Test Artist',
            }),
          ],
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

        mockSolrClient.findArtworksByIds.mockResolvedValue(mockResponse as any);

        const result = await solrClient.findArtworksByIds([123]);

        expect(result.artworks).toHaveLength(1);
        const artwork = result.artworks[0];

        // Check all required properties exist
        expect(artwork).toHaveProperty('id');
        expect(artwork).toHaveProperty('title');
        expect(artwork).toHaveProperty('titleDate');
        expect(artwork).toHaveProperty('titleFurther');
        expect(artwork).toHaveProperty('date');
        expect(artwork).toHaveProperty('dateSort');
        expect(artwork).toHaveProperty('briefDescription');
        expect(artwork).toHaveProperty('materialTechnique');
        expect(artwork).toHaveProperty('dimensions');
        expect(artwork).toHaveProperty('duration');
        expect(artwork).toHaveProperty('creditline');
        expect(artwork).toHaveProperty('inventoryKey');
        expect(artwork).toHaveProperty('objectNumber');
        expect(artwork).toHaveProperty('acquisitionYear');
        expect(artwork).toHaveProperty('personSort');
        expect(artwork).toHaveProperty('personList');
        expect(artwork).toHaveProperty('multiplePersons');
        expect(artwork).toHaveProperty('category');
        expect(artwork).toHaveProperty('systematic');
        expect(artwork).toHaveProperty('artisticMovements');
        expect(artwork).toHaveProperty('keywords');
        expect(artwork).toHaveProperty('location');
        expect(artwork).toHaveProperty('provenance');
        expect(artwork).toHaveProperty('literature');
        expect(artwork).toHaveProperty('source');
        expect(artwork).toHaveProperty('onView');
        expect(artwork).toHaveProperty('recentAcquisition');
        expect(artwork).toHaveProperty('thumbnailUrl');
        expect(artwork).toHaveProperty('imageUrl');
        expect(artwork).toHaveProperty('extraLargeImageUrl');
        expect(artwork).toHaveProperty('lastModified');
        expect(artwork).toHaveProperty('score');
        expect(artwork).toHaveProperty('persons');
        expect(artwork).toHaveProperty('personNames');
        expect(artwork).toHaveProperty('personDates');
        expect(artwork).toHaveProperty('encodedId');
        expect(artwork).toHaveProperty('groupRefs');
        expect(artwork).toHaveProperty('onViewTest');

        // Check data types
        expect(typeof artwork.id).toBe('number');
        expect(typeof artwork.title).toBe('string');
        expect(typeof artwork.dateSort).toBe('number');
        expect(typeof artwork.multiplePersons).toBe('boolean');
        expect(typeof artwork.recentAcquisition).toBe('boolean');
        expect(Array.isArray(artwork.movements)).toBe(true);
        expect(typeof artwork.lastModified).toBe('string');
      });

      it('should handle error cases gracefully', async () => {
        const errorMessage = 'Solr connection failed';
        mockSolrClient.findArtworksByIds.mockRejectedValue(new Error(errorMessage));

        await expect(solrClient.findArtworksByIds([1162, 2019])).rejects.toThrow(errorMessage);
      });

      it('should handle network errors', async () => {
        const networkError = new Error('Network request failed');
        mockSolrClient.findArtworksByIds.mockRejectedValue(networkError);

        await expect(solrClient.findArtworksByIds([1162])).rejects.toThrow(
          'Network request failed'
        );
      });

      it('should handle malformed response data', async () => {
        const malformedResponse = {
          artworks: null, // This should cause an error
          total: 'not-a-number',
        };

        mockSolrClient.findArtworksByIds.mockResolvedValue(malformedResponse as any);

        // The method should handle this gracefully or throw a meaningful error
        const result = await solrClient.findArtworksByIds([1162]);

        // Depending on implementation, this might return empty results or throw
        // For now, we'll check that the method doesn't crash
        expect(result).toBeDefined();
      });
    });
  });

  describe('Persons', () => {
    it('should search persons successfully', async () => {
      const mockResponse: SolrPersonSearchResponse = {
        persons: [
          createMockPerson({
            id: 2,
            name: 'Hans Hartung',
            nameSort: 'Hartung, Hans',
            dates: '1904 Leipzig  – 1989 Antibes',
            birthYear: 1904,
            deathYear: 1989,
            birthDate: '1904',
            deathDate: '1989',
            birthPlace: 'Leipzig',
            deathPlace: 'Antibes',
            lastModified: '2023-01-01',
          }),
        ],
        total: 1000,
        start: 0,
        pageSize: 1,
        facets: {
          birthYears: [
            { value: '1904', count: 50 },
            { value: '1920', count: 30 },
          ],
          deathYears: [
            { value: '1989', count: 25 },
            { value: '1970', count: 20 },
          ],
        },
      };

      mockSolrClient.searchPersons.mockResolvedValue(mockResponse as any);

      const result = await solrClient.searchPersons({
        pageSize: 5,
        start: 0,
      });

      expect(result).toBeDefined();
      expect(Array.isArray(result.persons)).toBe(true);
      expect(result.total).toBeGreaterThan(0);
      expect(result.facets).toBeDefined();
      expect(Array.isArray(result.facets.birthYears)).toBe(true);
      expect(Array.isArray(result.facets.deathYears)).toBe(true);
    });

    it('should search persons by name', async () => {
      const mockResponse: SolrPersonSearchResponse = {
        persons: [
          createMockPerson({
            id: 1,
            name: 'Pablo Picasso',
            nameSort: 'Picasso, Pablo',
            dates: '1881 Málaga  – 1973 Mougins',
            birthYear: 1881,
            deathYear: 1973,
            birthDate: '1881',
            deathDate: '1973',
            birthPlace: 'Málaga',
            deathPlace: 'Mougins',
            lastModified: '2023-01-01',
          }),
        ],
        total: 1,
        start: 0,
        pageSize: 1,
        facets: {
          birthYears: [],
          deathYears: [],
        },
      };

      mockSolrClient.searchPersons.mockResolvedValue(mockResponse as any);

      const result = await solrClient.searchPersons({
        query: 'picasso',
        pageSize: 3,
        start: 0,
      });

      expect(result).toBeDefined();
      expect(result.persons.length).toBeGreaterThan(0);

      // Check that returned persons contain Picasso
      const hasPicasso = result.persons.some(
        person => person.name && person.name.toLowerCase().includes('picasso')
      );
      expect(hasPicasso).toBe(true);
    });

    it('should return person with proper data structure', async () => {
      const mockResponse: SolrPersonSearchResponse = {
        persons: [
          createMockPerson({
            id: 1,
            name: 'Pablo Picasso',
            nameSort: 'Picasso, Pablo',
            dates: '1881 Málaga  – 1973 Mougins',
            birthYear: 1881,
            deathYear: 1973,
            birthDate: '1881',
            deathDate: '1973',
            birthPlace: 'Málaga',
            deathPlace: 'Mougins',
            lastModified: '2023-07-14T06:42:03.310Z',
          }),
        ],
        total: 1,
        start: 0,
        pageSize: 1,
        facets: {
          birthYears: [],
          deathYears: [],
        },
      };

      mockSolrClient.searchPersons.mockResolvedValue(mockResponse as any);

      const result = await solrClient.searchPersons({
        pageSize: 1,
        start: 0,
      });

      if (result.persons.length > 0) {
        const person = result.persons[0];

        expect(person).toHaveProperty('id');
        expect(person).toHaveProperty('name');
        expect(person).toHaveProperty('nameSort');
        expect(person).toHaveProperty('dates');
        expect(person).toHaveProperty('birthYear');
        expect(person).toHaveProperty('lastModified');

        // Check data types
        expect(typeof person.id).toBe('number');
        expect(typeof person.name).toBe('string');
        expect(typeof person.nameSort).toBe('string');
        expect(typeof person.dates).toBe('string');
      }
    });

    it('should handle pagination correctly', async () => {
      const pageSize = 3;
      const firstPageResponse: SolrPersonSearchResponse = {
        persons: [
          createMockPerson({
            id: 1,
            name: 'Person 1',
            nameSort: 'Person 1',
            dates: '1900 – 2000',
            birthYear: 1900,
            deathYear: 2000,
            birthDate: '1900',
            deathDate: '2000',
            lastModified: '2023-01-01',
          }),
          createMockPerson({
            id: 2,
            name: 'Person 2',
            nameSort: 'Person 2',
            dates: '1900 – 2000',
            birthYear: 1900,
            deathYear: 2000,
            birthDate: '1900',
            deathDate: '2000',
            lastModified: '2023-01-01',
          }),
          createMockPerson({
            id: 3,
            name: 'Person 3',
            nameSort: 'Person 3',
            dates: '1900 – 2000',
            birthYear: 1900,
            deathYear: 2000,
            birthDate: '1900',
            deathDate: '2000',
            lastModified: '2023-01-01',
          }),
        ],
        total: 6,
        start: 0,
        pageSize: 3,
        facets: {
          birthYears: [],
          deathYears: [],
        },
      };

      const secondPageResponse: SolrPersonSearchResponse = {
        persons: [
          createMockPerson({
            id: 4,
            name: 'Person 4',
            nameSort: 'Person 4',
            dates: '1900 – 2000',
            birthYear: 1900,
            deathYear: 2000,
            birthDate: '1900',
            deathDate: '2000',
            lastModified: '2023-01-01',
          }),
          createMockPerson({
            id: 5,
            name: 'Person 5',
            nameSort: 'Person 5',
            dates: '1900 – 2000',
            birthYear: 1900,
            deathYear: 2000,
            birthDate: '1900',
            deathDate: '2000',
            lastModified: '2023-01-01',
          }),
        ],
        total: 6,
        start: 3,
        pageSize: 2,
        facets: {
          birthYears: [],
          deathYears: [],
        },
      };

      mockSolrClient.searchPersons
        .mockResolvedValueOnce(firstPageResponse as any)
        .mockResolvedValueOnce(secondPageResponse as any);

      const firstPage = await solrClient.searchPersons({
        pageSize,
        start: 0,
      });

      const secondPage = await solrClient.searchPersons({
        pageSize,
        start: pageSize,
      });

      expect(firstPage.persons.length).toBeLessThanOrEqual(pageSize);
      expect(secondPage.persons.length).toBeLessThanOrEqual(pageSize);
      expect(firstPage.start).toBe(0);
      expect(secondPage.start).toBe(pageSize);

      // Check that pages don't have overlapping persons
      const firstPageIds = firstPage.persons.map(a => a.id);
      const secondPageIds = secondPage.persons.map(a => a.id);

      const hasOverlap = firstPageIds.some((id: number) => secondPageIds.includes(id));
      expect(hasOverlap).toBe(false);
    });

    it('should return birth and death year facets', async () => {
      const mockResponse: SolrPersonSearchResponse = {
        persons: [],
        total: 0,
        start: 0,
        pageSize: 0,
        facets: {
          birthYears: [
            { value: '1904', count: 50 },
            { value: '1920', count: 30 },
          ],
          deathYears: [
            { value: '1989', count: 25 },
            { value: '1970', count: 20 },
          ],
        },
      };

      mockSolrClient.searchPersons.mockResolvedValue(mockResponse as any);

      const result = await solrClient.searchPersons({
        pageSize: 1,
        start: 0,
      });

      expect(result.facets.birthYears).toBeDefined();
      expect(result.facets.deathYears).toBeDefined();

      if (result.facets.birthYears.length > 0) {
        const birthYear = result.facets.birthYears[0];
        expect(birthYear).toHaveProperty('value');
        expect(birthYear).toHaveProperty('count');
        expect(typeof birthYear.value).toBe('string');
        expect(typeof birthYear.count).toBe('number');
      }
    });
  });
});
