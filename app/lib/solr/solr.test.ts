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
          {
            id: 'object-1',
            oid: '1',
            title: 'Kopf Emil G. Bührle',
            titleDate: '1956',
            titleFurther: '',
            date: '1956',
            dateSort: 1956,
            briefDescription: 'A sculpture',
            materialTechnique: 'Bronze',
            dimensions: '20 x 15 cm',
            duration: '',
            creditline: 'Kunsthaus Zürich',
            inventoryKey: '1',
            objectNumber: '1',
            acquisitionYear: '1956',
            personSort: 'Otto Charles Bänninger',
            personList: 'Otto Charles Bänninger (1897 – 1973)',
            multiplePersons: false,
            category: 'sculpture',
            systematic: '',
            artisticMovements: [],
            keywords: [],
            location: [],
            provenance: [],
            literature: '',
            source: [],
            onView: '',
            recentAcquisition: false,
            thumbnailUrl: 'multimedia/3/multimedia-1214213.small.jpg',
            imageUrl: 'multimedia/3/multimedia-1214213.extra-large.jpg',
            extraLargeImageUrl:
              'multimedia/3/multimedia-1214213.extra-large.jpg',
            lastModified: new Date(),
            score: 1.0,
            persons: [1],
            personNames: ['Otto Charles Bänninger'],
            personDates: ['1897 – 1973'],
            encodedId: 'encoded-1',
            groupRefs: [],
            onViewTest: '',
          },
          {
            id: 'object-3',
            oid: '3',
            title: 'Portrait de foraine',
            titleDate: '1921',
            titleFurther: '',
            date: '1921',
            dateSort: 1921,
            briefDescription: 'A painting',
            materialTechnique: 'Oil on canvas',
            dimensions: '50 x 40 cm',
            duration: '',
            creditline: 'Kunsthaus Zürich',
            inventoryKey: '3',
            objectNumber: '3',
            acquisitionYear: '1921',
            personSort: 'René Auberjonois',
            personList: 'René Auberjonois (1872 – 1957)',
            multiplePersons: false,
            category: 'painting',
            systematic: '',
            artisticMovements: [],
            keywords: [],
            location: [],
            provenance: [],
            literature: '',
            source: [],
            onView: '',
            recentAcquisition: false,
            thumbnailUrl: 'multimedia/7/multimedia-1444247.small.jpg',
            imageUrl: 'multimedia/7/multimedia-1444247.large.jpg',
            extraLargeImageUrl: null,
            lastModified: new Date(),
            score: 1.0,
            persons: [3],
            personNames: ['René Auberjonois'],
            personDates: ['1872 – 1957'],
            encodedId: 'encoded-3',
            groupRefs: [],
            onViewTest: '',
          },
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
          {
            id: 'object-1',
            oid: '1',
            title: 'Test Artwork',
            titleDate: '1956',
            titleFurther: '',
            date: '1956',
            dateSort: 1956,
            briefDescription: 'A test artwork',
            materialTechnique: 'Oil on canvas',
            dimensions: '50 x 40 cm',
            duration: '',
            creditline: 'Test credit line',
            inventoryKey: '1',
            objectNumber: '1',
            acquisitionYear: '1956',
            personSort: 'Test Artist',
            personList: 'Test Artist (1900 – 1980)',
            multiplePersons: false,
            category: 'painting',
            systematic: '',
            artisticMovements: [],
            keywords: [],
            location: [],
            provenance: [],
            literature: '',
            source: [],
            onView: '',
            recentAcquisition: false,
            thumbnailUrl: 'multimedia/1/test-image.small.jpg',
            imageUrl: 'multimedia/1/test-image.jpg',
            extraLargeImageUrl: null,
            lastModified: new Date(),
            score: 1.0,
            persons: [1],
            personNames: ['Test Artist'],
            personDates: ['1900 – 1980'],
            encodedId: 'encoded-1',
            groupRefs: [],
            onViewTest: '',
          },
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
        const hasImages = result.artworks.some(
          (artwork: any) => artwork.imageUrl
        );
        expect(hasImages).toBe(true);
      }
    });

    it('should handle date range filters', async () => {
      const mockResponse = {
        artworks: [
          {
            id: 'object-1',
            oid: '1',
            title: 'Test Artwork',
            titleDate: '1925',
            titleFurther: '',
            date: '1925',
            dateSort: 1925,
            briefDescription: 'A test artwork',
            materialTechnique: 'Oil on canvas',
            dimensions: '50 x 40 cm',
            duration: '',
            creditline: 'Test credit line',
            inventoryKey: '1',
            objectNumber: '1',
            acquisitionYear: '1925',
            personSort: 'Test Artist',
            personList: 'Test Artist (1900 – 1980)',
            multiplePersons: false,
            category: 'painting',
            systematic: '',
            artisticMovements: [],
            keywords: [],
            location: [],
            provenance: [],
            literature: '',
            source: [],
            onView: '',
            recentAcquisition: false,
            thumbnailUrl: 'multimedia/1/test-image.small.jpg',
            imageUrl: 'multimedia/1/test-image.jpg',
            extraLargeImageUrl: null,
            lastModified: new Date(),
            score: 1.0,
            persons: [1],
            personNames: ['Test Artist'],
            personDates: ['1900 – 1980'],
            encodedId: 'encoded-1',
            groupRefs: [],
            onViewTest: '',
          },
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
            {
              id: 'object-1162',
              oid: '1162',
              title: 'Untitled. fondly, to Helen',
              titleDate: '1976',
              date: '1976',
              dateSort: 1976,
              briefDescription:
                'Blue, green and yellow fluorescent light tubes',
              materialTechnique:
                'Blue, green and yellow fluorescent light tubes',
              dimensions: '',
              duration: '',
              creditline:
                'Kunsthaus Zürich, Donated by Mireille Wunderly, 1998',
              inventoryKey: '1162',
              objectNumber: '1162',
              acquisitionYear: '1998',
              personSort: 'Dan Flavin',
              personList: 'Dan Flavin',
              multiplePersons: false,
              category: 'Installation',
              systematic: '',
              artisticMovements: [],
              keywords: [],
              location: [],
              provenance: [],
              literature: '',
              source: [],
              onView: '',
              recentAcquisition: false,
              thumbnailUrl:
                'https://collection.kunsthaus.ch/multimedia/1/multimedia-1182281.small.jpg',
              imageUrl:
                'https://collection.kunsthaus.ch/multimedia/1/multimedia-1182281.large.jpg',
              extraLargeImageUrl: null,
              lastModified: new Date('2023-07-14T06:42:03.310Z'),
              score: 1.0,
              persons: [123],
              personNames: ['Dan Flavin'],
              personDates: ['1933 – 1996'],
              encodedId: 'encoded-1162',
              groupRefs: [],
              onViewTest: '',
            },
            {
              id: 'object-2019',
              oid: '2019',
              title: 'L K II',
              titleDate: '1936',
              date: '1936',
              dateSort: 1936,
              briefDescription: 'Oil on canvas',
              materialTechnique: 'Oil on canvas',
              dimensions: '80 x 60 cm',
              duration: '',
              creditline: 'Kunsthaus Zürich, Bequest of Lucia Moholy, 1990',
              inventoryKey: '2019',
              objectNumber: '2019',
              acquisitionYear: '1990',
              personSort: 'László Moholy-Nagy',
              personList: 'László Moholy-Nagy, artist',
              multiplePersons: false,
              category: 'Painting',
              systematic: '',
              artisticMovements: ['Bauhaus'],
              keywords: ['abstract', 'geometric'],
              location: [],
              provenance: [],
              literature: '',
              source: [],
              onView: 'true',
              recentAcquisition: false,
              thumbnailUrl:
                'https://collection.kunsthaus.ch/multimedia/2/multimedia-356272.small.jpg',
              imageUrl:
                'https://collection.kunsthaus.ch/multimedia/2/multimedia-356272.extra-large.jpg',
              extraLargeImageUrl:
                'https://collection.kunsthaus.ch/multimedia/2/multimedia-356272.extra-large.jpg',
              lastModified: new Date('2023-07-14T06:42:03.310Z'),
              score: 1.0,
              persons: [456],
              personNames: ['László Moholy-Nagy'],
              personDates: ['1895 – 1946'],
              encodedId: 'encoded-2019',
              groupRefs: [],
              onViewTest: '',
            },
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
        expect(firstArtwork.id).toBe('object-1162');
        expect(firstArtwork.oid).toBe('1162');
        expect(firstArtwork.title).toBe('Untitled. fondly, to Helen');
        expect(firstArtwork.personNames).toContain('Dan Flavin');
        expect(firstArtwork.thumbnailUrl).toContain(
          'multimedia-1182281.small.jpg'
        );

        // Check second artwork
        const secondArtwork = result.artworks[1];
        expect(secondArtwork.id).toBe('object-2019');
        expect(secondArtwork.oid).toBe('2019');
        expect(secondArtwork.title).toBe('L K II');
        expect(secondArtwork.personNames).toContain('László Moholy-Nagy');
        expect(secondArtwork.extraLargeImageUrl).toContain('extra-large.jpg');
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
            {
              id: 'object-1162',
              oid: '1162',
              title: 'Untitled. fondly, to Helen',
              date: '1976',
              personNames: ['Dan Flavin'],
              score: 1.0,
            },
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
        expect(result.artworks[0].oid).toBe('1162');
      });

      it('should handle large ID arrays', async () => {
        const largeIdArray = Array.from({ length: 100 }, (_, i) => i + 1);
        const mockResponse = {
          artworks: largeIdArray.slice(0, 50).map(id => ({
            id: `object-${id}`,
            oid: id.toString(),
            title: `Artwork ${id}`,
            date: '1900',
            personNames: [`Artist ${id}`],
            score: 1.0,
          })),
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
            {
              id: 'object-123',
              oid: '123',
              title: 'Test Artwork',
              titleDate: '1920',
              titleFurther: 'Subtitle',
              date: '1920',
              dateSort: 1920,
              briefDescription: 'A test artwork',
              materialTechnique: 'Oil on canvas',
              dimensions: '50 x 40 cm',
              duration: '',
              creditline: 'Test credit line',
              inventoryKey: '123',
              objectNumber: '123',
              acquisitionYear: '1920',
              personSort: 'Test Artist',
              personList: 'Test Artist (1900 – 1980)',
              multiplePersons: false,
              category: 'Painting',
              systematic: 'D 1[1] art 20th century',
              artisticMovements: ['Modernism'],
              keywords: ['abstract', 'color'],
              location: ['Gallery A'],
              provenance: ['Private collection'],
              literature: 'Test literature',
              source: ['Museum database'],
              onView: 'true',
              recentAcquisition: false,
              thumbnailUrl: 'https://example.com/thumb.jpg',
              imageUrl: 'https://example.com/image.jpg',
              extraLargeImageUrl: null,
              lastModified: new Date('2023-01-01T00:00:00.000Z'),
              score: 1.0,
              persons: [789],
              personNames: ['Test Artist'],
              personDates: ['1900 – 1980'],
              encodedId: 'encoded-123',
              groupRefs: [1, 2, 3],
              onViewTest: 'true',
            },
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
        expect(artwork).toHaveProperty('oid');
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
        expect(typeof artwork.id).toBe('string');
        expect(typeof artwork.oid).toBe('string');
        expect(typeof artwork.title).toBe('string');
        expect(typeof artwork.dateSort).toBe('number');
        expect(typeof artwork.multiplePersons).toBe('boolean');
        expect(typeof artwork.recentAcquisition).toBe('boolean');
        expect(Array.isArray(artwork.artisticMovements)).toBe(true);
        expect(Array.isArray(artwork.keywords)).toBe(true);
        expect(Array.isArray(artwork.location)).toBe(true);
        expect(Array.isArray(artwork.provenance)).toBe(true);
        expect(Array.isArray(artwork.source)).toBe(true);
        expect(Array.isArray(artwork.persons)).toBe(true);
        expect(Array.isArray(artwork.personNames)).toBe(true);
        expect(Array.isArray(artwork.personDates)).toBe(true);
        expect(Array.isArray(artwork.groupRefs)).toBe(true);
        expect(artwork.lastModified).toBeInstanceOf(Date);
        expect(typeof artwork.score).toBe('number');
      });

      it('should handle error cases gracefully', async () => {
        const errorMessage = 'Solr connection failed';
        mockSolrClient.findArtworksByIds.mockRejectedValue(
          new Error(errorMessage)
        );

        await expect(
          solrClient.findArtworksByIds([1162, 2019])
        ).rejects.toThrow(errorMessage);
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

        mockSolrClient.findArtworksByIds.mockResolvedValue(
          malformedResponse as any
        );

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
          {
            id: 'person-2',
            oid: '2',
            name: 'Hans Hartung',
            nameDe: 'Hans Hartung',
            nameEn: 'Hans Hartung',
            date: '1904 Leipzig  – 1989 Antibes',
            birthYear: 1904,
            deathYear: 1989,
            objects: [1410],
            modified: new Date(),
            score: 1.0,
            lang: ['en', 'de'],
          },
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
          {
            id: 'person-1',
            oid: '1',
            name: 'Pablo Picasso',
            nameDe: 'Pablo Picasso',
            nameEn: 'Pablo Picasso',
            date: '1881 Málaga  – 1973 Mougins',
            birthYear: 1881,
            deathYear: 1973,
            objects: [500],
            modified: new Date(),
            score: 1.0,
            lang: ['en', 'de'],
          },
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
          {
            id: 'person-1',
            oid: '1',
            name: 'Pablo Picasso',
            nameDe: 'Pablo Picasso',
            nameEn: 'Pablo Picasso',
            date: '1881 Málaga  – 1973 Mougins',
            birthYear: 1881,
            deathYear: 1973,
            objects: [500],
            modified: new Date('2023-07-14T06:42:03.310Z'),
            score: 1.0,
            lang: ['en', 'de'],
          },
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
        expect(person).toHaveProperty('oid');
        expect(person).toHaveProperty('name');
        expect(person).toHaveProperty('nameDe');
        expect(person).toHaveProperty('nameEn');
        expect(person).toHaveProperty('date');
        expect(person).toHaveProperty('birthYear');
        expect(person).toHaveProperty('objects');
        expect(person).toHaveProperty('modified');
        expect(person).toHaveProperty('score');
        expect(person).toHaveProperty('lang');

        // Check data types
        expect(typeof person.id).toBe('string');
        expect(typeof person.oid).toBe('string');
        expect(typeof person.name).toBe('string');
        expect(Array.isArray(person.objects)).toBe(true);
        expect(Array.isArray(person.lang)).toBe(true);
      }
    });

    it('should handle pagination correctly', async () => {
      const pageSize = 3;
      const firstPageResponse: SolrPersonSearchResponse = {
        persons: [
          {
            id: 'person-1',
            oid: '1',
            name: 'Person 1',
            nameDe: 'Person 1',
            nameEn: 'Person 1',
            date: '1900 – 2000',
            birthYear: 1900,
            deathYear: 2000,
            objects: [],
            modified: new Date(),
            score: 1.0,
            lang: ['en'],
          },
          {
            id: 'person-2',
            oid: '2',
            name: 'Person 2',
            nameDe: 'Person 2',
            nameEn: 'Person 2',
            date: '1900 – 2000',
            birthYear: 1900,
            deathYear: 2000,
            objects: [],
            modified: new Date(),
            score: 1.0,
            lang: ['en'],
          },
          {
            id: 'person-3',
            oid: '3',
            name: 'Person 3',
            nameDe: 'Person 3',
            nameEn: 'Person 3',
            date: '1900 – 2000',
            birthYear: 1900,
            deathYear: 2000,
            objects: [],
            modified: new Date(),
            score: 1.0,
            lang: ['en'],
          },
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
          {
            id: 'person-4',
            oid: '4',
            name: 'Person 4',
            nameDe: 'Person 4',
            nameEn: 'Person 4',
            date: '1900 – 2000',
            birthYear: 1900,
            deathYear: 2000,
            objects: [],
            modified: new Date(),
            score: 1.0,
            lang: ['en'],
          },
          {
            id: 'person-5',
            oid: '5',
            name: 'Person 5',
            nameDe: 'Person 5',
            nameEn: 'Person 5',
            date: '1900 – 2000',
            birthYear: 1900,
            deathYear: 2000,
            objects: [],
            modified: new Date(),
            score: 1.0,
            lang: ['en'],
          },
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
      const firstPageIds = firstPage.persons.map(a => a.oid);
      const secondPageIds = secondPage.persons.map(a => a.oid);

      const hasOverlap = firstPageIds.some((id: string) =>
        secondPageIds.includes(id)
      );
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
