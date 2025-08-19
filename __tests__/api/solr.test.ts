import { solrClient } from '../../app/lib/solr';

describe('Solr Client', () => {
  describe('Artworks', () => {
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
        const artworkId = searchResult.artworks[0].oid;
        const artwork = await solrClient.getArtworkById(artworkId);
        
        expect(artwork).toBeDefined();
        expect(artwork?.oid).toBe(artworkId);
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

  describe('Artists', () => {
    it('should search artists successfully', async () => {
      const result = await solrClient.searchArtists({
        pageSize: 5,
        start: 0
      });

      expect(result).toBeDefined();
      expect(Array.isArray(result.artworks)).toBe(true);
      expect(result.total).toBeGreaterThan(0);
      expect(result.facets).toBeDefined();
      expect(Array.isArray(result.facets.birthYears)).toBe(true);
      expect(Array.isArray(result.facets.deathYears)).toBe(true);
    }, 10000);

    it('should search artists by name', async () => {
      const result = await solrClient.searchArtists({
        query: 'picasso',
        pageSize: 3,
        start: 0
      });

      expect(result).toBeDefined();
      expect(result.artworks.length).toBeGreaterThan(0);
      
      // Check that returned artists contain Picasso
      const hasPicasso = result.artworks.some((artist: any) => 
        artist.name && artist.name.toLowerCase().includes('picasso')
      );
      expect(hasPicasso).toBe(true);
    }, 10000);

    it('should get artist by ID', async () => {
      // First search for an artist to get an ID
      const searchResult = await solrClient.searchArtists({
        query: 'picasso',
        pageSize: 1,
        start: 0
      });

      if (searchResult.artworks.length > 0) {
        const artistId = searchResult.artworks[0].oid;
        const artist = await solrClient.getArtistById(artistId);
        
        expect(artist).toBeDefined();
        expect(artist?.oid).toBe(artistId);
        expect(artist?.name).toBeDefined();
        expect(artist?.birthYear).toBeDefined();
      }
    }, 10000);

    it('should return artist with proper data structure', async () => {
      const result = await solrClient.searchArtists({
        pageSize: 1,
        start: 0
      });

      if (result.artworks.length > 0) {
        const artist = result.artworks[0];
        
        expect(artist).toHaveProperty('id');
        expect(artist).toHaveProperty('oid');
        expect(artist).toHaveProperty('name');
        expect(artist).toHaveProperty('nameDe');
        expect(artist).toHaveProperty('nameEn');
        expect(artist).toHaveProperty('date');
        expect(artist).toHaveProperty('birthYear');
        expect(artist).toHaveProperty('objects');
        expect(artist).toHaveProperty('modified');
        expect(artist).toHaveProperty('score');
        expect(artist).toHaveProperty('lang');
        
        // Check data types
        expect(typeof artist.id).toBe('string');
        expect(typeof artist.oid).toBe('string');
        expect(typeof artist.name).toBe('string');
        expect(Array.isArray(artist.objects)).toBe(true);
        expect(Array.isArray(artist.lang)).toBe(true);
      }
    }, 10000);

    it('should handle pagination correctly', async () => {
      const pageSize = 3;
      const firstPage = await solrClient.searchArtists({
        pageSize,
        start: 0
      });

      const secondPage = await solrClient.searchArtists({
        pageSize,
        start: pageSize
      });

      expect(firstPage.artworks.length).toBeLessThanOrEqual(pageSize);
      expect(secondPage.artworks.length).toBeLessThanOrEqual(pageSize);
      expect(firstPage.start).toBe(0);
      expect(secondPage.start).toBe(pageSize);
      
      // Check that pages don't have overlapping artists
      const firstPageIds = firstPage.artworks.map((a: any) => a.oid);
      const secondPageIds = secondPage.artworks.map((a: any) => a.oid);
      
      const hasOverlap = firstPageIds.some((id: string) => secondPageIds.includes(id));
      expect(hasOverlap).toBe(false);
    }, 15000);

    it('should return birth and death year facets', async () => {
      const result = await solrClient.searchArtists({
        pageSize: 1,
        start: 0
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
    }, 10000);
  });

  describe('Error Handling', () => {
    it('should handle invalid artist ID gracefully', async () => {
      const artist = await solrClient.getArtistById('invalid-id');
      expect(artist).toBeNull();
    }, 10000);

    it('should handle invalid artwork ID gracefully', async () => {
      const artwork = await solrClient.getArtworkById('invalid-id');
      expect(artwork).toBeNull();
    }, 10000);
  });
});
