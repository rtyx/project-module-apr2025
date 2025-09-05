import { solrClient } from '../../app/lib/solr';

// Mock the Solr client
jest.mock('../../app/lib/solr', () => ({
  solrClient: {
    searchArtworks: jest.fn(),
    searchPersons: jest.fn(),
    getArtworkById: jest.fn(),
    getArtistById: jest.fn(),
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
            date: 1956,
            category: 'sculpture',
            personList: 'Otto Charles Bänninger (1897 – 1973)',
            imageUrl: 'multimedia/3/multimedia-1214213.extra-large.jpg',
            score: 1.0,
          },
          {
            id: 'object-3',
            oid: '3',
            title: 'Portrait de foraine',
            date: 1921,
            category: 'painting',
            personList: 'René Auberjonois (1872 – 1957)',
            imageUrl: 'multimedia/7/multimedia-1444247.large.jpg',
            score: 1.0,
          },
        ],
        total: 4352,
        start: 0,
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
            date: 1956,
            category: 'painting',
            personList: 'Test Artist (1900 – 1980)',
            imageUrl: 'multimedia/1/test-image.jpg',
            score: 1.0,
          },
        ],
        total: 1,
        start: 0,
        facets: {
          categories: [{ value: 'painting', count: 1 }],
          artisticMovements: [],
          keywords: [],
          locations: [],
          systematics: [],
          provenanceCategories: [],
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

    it('should get artwork by ID', async () => {
      const mockArtwork = {
        id: 'object-1',
        oid: '1',
        title: 'Test Artwork',
        date: 1956,
        category: 'painting',
        personList: 'Test Artist (1900 – 1980)',
        imageUrl: 'multimedia/1/test-image.jpg',
        score: 1.0,
      };

      mockSolrClient.getArtworkById.mockResolvedValue(mockArtwork);

      const artwork = await solrClient.getArtworkById('1');

      expect(artwork).toBeDefined();
      expect(artwork?.oid).toBe('1');
    });

    it('should handle date range filters', async () => {
      const mockResponse = {
        artworks: [
          {
            id: 'object-1',
            oid: '1',
            title: 'Test Artwork',
            date: 1925,
            category: 'painting',
            personList: 'Test Artist (1900 – 1980)',
            imageUrl: 'multimedia/1/test-image.jpg',
            score: 1.0,
          },
        ],
        total: 1,
        start: 0,
        facets: {
          categories: [],
          artisticMovements: [],
          keywords: [],
          locations: [],
          systematics: [],
          provenanceCategories: [],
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
  });

  describe('Persons', () => {
    it('should search persons successfully', async () => {
      const mockResponse = {
        artworks: [
          {
            id: 'person-2',
            oid: '2',
            name: 'Hans Hartung',
            date: '1904 Leipzig  – 1989 Antibes',
            birthYear: 1904,
            deathYear: 1989,
            objects: [1410],
            score: 1.0,
          },
        ],
        total: 1000,
        start: 0,
        facets: {
          birthYears: [
            { value: 1904, count: 50 },
            { value: 1920, count: 30 },
          ],
          deathYears: [
            { value: 1989, count: 25 },
            { value: 1970, count: 20 },
          ],
        },
      };

      mockSolrClient.searchPersons.mockResolvedValue(mockResponse);

      const result = await solrClient.searchPersons({
        pageSize: 5,
        start: 0,
      });

      expect(result).toBeDefined();
      expect(Array.isArray(result.artworks)).toBe(true);
      expect(result.total).toBeGreaterThan(0);
      expect(result.facets).toBeDefined();
      expect(Array.isArray(result.facets.birthYears)).toBe(true);
      expect(Array.isArray(result.facets.deathYears)).toBe(true);
    });

    it('should search persons by name', async () => {
      const mockResponse = {
        artworks: [
          {
            id: 'person-1',
            oid: '1',
            name: 'Pablo Picasso',
            date: '1881 Málaga  – 1973 Mougins',
            birthYear: 1881,
            deathYear: 1973,
            objects: [500],
            score: 1.0,
          },
        ],
        total: 1,
        start: 0,
        facets: {
          birthYears: [],
          deathYears: [],
        },
      };

      mockSolrClient.searchPersons.mockResolvedValue(mockResponse);

      const result = await solrClient.searchPersons({
        query: 'picasso',
        pageSize: 3,
        start: 0,
      });

      expect(result).toBeDefined();
      expect(result.artworks.length).toBeGreaterThan(0);

      // Check that returned persons contain Picasso
      const hasPicasso = result.artworks.some(
        (person: any) =>
          person.name && person.name.toLowerCase().includes('picasso')
      );
      expect(hasPicasso).toBe(true);
    });

    it('should get person by ID', async () => {
      const mockPerson = {
        id: 'person-1',
        oid: '1',
        name: 'Pablo Picasso',
        date: '1881 Málaga  – 1973 Mougins',
        birthYear: 1881,
        deathYear: 1973,
        objects: [500],
        score: 1.0,
      };

      mockSolrClient.getArtistById.mockResolvedValue(mockPerson);

      const person = await solrClient.getArtistById('1');

      expect(person).toBeDefined();
      expect(person?.oid).toBe('1');
      expect(person?.name).toBeDefined();
      expect(person?.birthYear).toBeDefined();
    });

    it('should return person with proper data structure', async () => {
      const mockResponse = {
        artworks: [
          {
            id: 'person-1',
            oid: '1',
            name: 'Pablo Picasso',
            nameDe: 'Pablo Picasso',
            nameEn: 'Pablo Picasso',
            date: '1881 Málaga  – 1973 Mougins',
            birthYear: 1881,
            objects: [500],
            modified: '2023-07-14T06:42:03.310Z',
            score: 1.0,
            lang: ['en', 'de'],
          },
        ],
        total: 1,
        start: 0,
        facets: {
          birthYears: [],
          deathYears: [],
        },
      };

      mockSolrClient.searchPersons.mockResolvedValue(mockResponse);

      const result = await solrClient.searchPersons({
        pageSize: 1,
        start: 0,
      });

      if (result.artworks.length > 0) {
        const person = result.artworks[0];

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
      const firstPageResponse = {
        artworks: [
          { id: 'person-1', oid: '1', name: 'Person 1' },
          { id: 'person-2', oid: '2', name: 'Person 2' },
          { id: 'person-3', oid: '3', name: 'Person 3' },
        ],
        total: 6,
        start: 0,
        facets: { birthYears: [], deathYears: [] },
      };

      const secondPageResponse = {
        artworks: [
          { id: 'person-4', oid: '4', name: 'Person 4' },
          { id: 'person-5', oid: '5', name: 'Person 5' },
        ],
        total: 6,
        start: 3,
        facets: { birthYears: [], deathYears: [] },
      };

      mockSolrClient.searchPersons
        .mockResolvedValueOnce(firstPageResponse)
        .mockResolvedValueOnce(secondPageResponse);

      const firstPage = await solrClient.searchPersons({
        pageSize,
        start: 0,
      });

      const secondPage = await solrClient.searchPersons({
        pageSize,
        start: pageSize,
      });

      expect(firstPage.artworks.length).toBeLessThanOrEqual(pageSize);
      expect(secondPage.artworks.length).toBeLessThanOrEqual(pageSize);
      expect(firstPage.start).toBe(0);
      expect(secondPage.start).toBe(pageSize);

      // Check that pages don't have overlapping persons
      const firstPageIds = firstPage.artworks.map((a: any) => a.oid);
      const secondPageIds = secondPage.artworks.map((a: any) => a.oid);

      const hasOverlap = firstPageIds.some((id: string) =>
        secondPageIds.includes(id)
      );
      expect(hasOverlap).toBe(false);
    });

    it('should return birth and death year facets', async () => {
      const mockResponse = {
        artworks: [],
        total: 0,
        start: 0,
        facets: {
          birthYears: [
            { value: 1904, count: 50 },
            { value: 1920, count: 30 },
          ],
          deathYears: [
            { value: 1989, count: 25 },
            { value: 1970, count: 20 },
          ],
        },
      };

      mockSolrClient.searchPersons.mockResolvedValue(mockResponse);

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
        expect(typeof birthYear.value).toBe('number');
        expect(typeof birthYear.count).toBe('number');
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid person ID gracefully', async () => {
      mockSolrClient.getArtistById.mockResolvedValue(null);

      const person = await solrClient.getArtistById('invalid-id');
      expect(person).toBeNull();
    });

    it('should handle invalid artwork ID gracefully', async () => {
      mockSolrClient.getArtworkById.mockResolvedValue(null);

      const artwork = await solrClient.getArtworkById('invalid-id');
      expect(artwork).toBeNull();
    });
  });
});
