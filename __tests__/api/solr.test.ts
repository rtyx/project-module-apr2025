import { solrClient } from '../../app/lib/solr';

describe('Solr Client', () => {
  it('should search artworks successfully', async () => {
    const result = await solrClient.searchArtworks({
      pageSize: 5,
      start: 0
    });

    expect(result).toBeDefined();
    expect(Array.isArray(result.artworks)).toBe(true);
    expect(result.total).toBeGreaterThan(0);
    expect(result.facets).toBeDefined();
    expect(Array.isArray(result.facets.categories)).toBe(true);
    expect(Array.isArray(result.facets.artisticMovements)).toBe(true);
  }, 10000); // 10 second timeout for external API call

  it('should handle search with filters', async () => {
    const result = await solrClient.searchArtworks({
      pageSize: 3,
      start: 0,
      categories: ['Malerei'],
      withImages: 'true'
    });

    expect(result).toBeDefined();
    expect(result.artworks.length).toBeLessThanOrEqual(3);
    
    // Check that returned artworks have images
    if (result.artworks.length > 0) {
      const hasImages = result.artworks.some((artwork: any) => artwork.imageUrl);
      expect(hasImages).toBe(true);
    }
  }, 10000);

  it('should get artwork by ID', async () => {
    // First search for an artwork to get an ID
    const searchResult = await solrClient.searchArtworks({
      pageSize: 1,
      start: 0
    });

    if (searchResult.artworks.length > 0) {
      const artworkId = searchResult.artworks[0].id;
      const artwork = await solrClient.getArtworkById(artworkId);
      
      expect(artwork).toBeDefined();
      expect(artwork?.id).toBe(artworkId);
    }
  }, 10000);

  it('should handle date range filters', async () => {
    const result = await solrClient.searchArtworks({
      pageSize: 5,
      start: 0,
      dateFrom: 1900,
      dateTo: 1950
    });

    expect(result).toBeDefined();
    expect(Array.isArray(result.artworks)).toBe(true);
    
    // Check that returned artworks are within the date range
    if (result.artworks.length > 0) {
      const inDateRange = result.artworks.every((artwork: any) => {
        const date = artwork.dateSort;
        return date && date >= 1900 && date <= 1950;
      });
      expect(inDateRange).toBe(true);
    }
  }, 10000);

  it('should return proper facet structure', async () => {
    const result = await solrClient.searchArtworks({
      pageSize: 1,
      start: 0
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
  }, 10000);
});
