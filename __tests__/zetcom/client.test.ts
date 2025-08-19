import { zetcomClient } from '../../app/lib/zetcom/client';
import fs from 'fs';
import path from 'path';

// Load the XML fixture
const xmlFixturePath = path.join(__dirname, '../fixtures/zetcom-artwork-4161.xml');
const xmlFixture = fs.readFileSync(xmlFixturePath, 'utf-8');

// Mock the fetch function to return our fixture data
global.fetch = jest.fn();

describe('ZetcomClient', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getArtworkById', () => {
    it('should retrieve artwork data for ID 4161', async () => {
      // Mock fetch to return our XML fixture
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve(xmlFixture),
      });

      const artworkData = await zetcomClient.getArtworkById('4161');
      
      expect(artworkData).toBeDefined();
      expect(typeof artworkData).toBe('string');
      expect(artworkData).toContain('<?xml');
      expect(artworkData).toContain('Tête qui regarde');
      expect(artworkData).toContain('Alberto Giacometti');
      expect(artworkData).toContain('1928');
      
      // Verify fetch was called with correct parameters
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/module/Object/4161'),
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            'Authorization': expect.stringContaining('Basic '),
            'Accept': 'application/xml',
          }),
        })
      );
    });

    it('should handle invalid artwork ID gracefully', async () => {
      // Mock fetch to return a 404 error
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      });

      await expect(zetcomClient.getArtworkById('999999')).rejects.toThrow('Failed to get artwork 999999: 404 Not Found');
    });

    it('should handle API errors gracefully', async () => {
      // Mock fetch to return a 403 error
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 403,
        statusText: 'Forbidden',
      });

      await expect(zetcomClient.getArtworkById('4161')).rejects.toThrow('Failed to get artwork 4161: 403 Forbidden');
    });
  });

  describe('getArtworkByIdAsJSON', () => {
    it('should retrieve and parse artwork data for ID 4161', async () => {
      // Mock fetch to return our XML fixture
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve(xmlFixture),
      });

      const artwork = await zetcomClient.getArtworkByIdAsJSON('4161');
      
      expect(artwork).toBeDefined();
      expect(typeof artwork).toBe('object');
      expect(artwork.id).toBe(4161);
      expect(artwork.titleTxt).toContain('Tête qui regarde');
      expect(artwork.personSort).toContain('Alberto Giacometti');
      expect(artwork.dateEn).toBe(1928);
      expect(artwork.materialTechniqueEn).toContain('Marmor'); // The parser extracts 'Marmor', not 'Marble'
      expect(artwork.objectNumber).toBe('GS 012');
    });

    it('should handle invalid artwork ID gracefully for JSON', async () => {
      // Mock fetch to return a 404 error
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      });

      await expect(zetcomClient.getArtworkByIdAsJSON('999999')).rejects.toThrow('Failed to get artwork 999999: 404 Not Found');
    });
  });

  describe('searchModule', () => {
    it('should search module successfully', async () => {
      const searchQuery = '<search><field name="__id">4161</field></search>';
      
      // Mock fetch to return our XML fixture
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve(xmlFixture),
      });

      const result = await zetcomClient.searchModule('Object', searchQuery);
      
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
      expect(result).toContain('<?xml');
      
      // Verify fetch was called with correct parameters
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/module/Object/search'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': expect.stringContaining('Basic '),
            'Content-Type': 'application/xml',
          }),
          body: searchQuery,
        })
      );
    });

    it('should handle search errors gracefully', async () => {
      const searchQuery = '<search><field name="__id">999999</field></search>';
      
      // Mock fetch to return an error
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      });

      await expect(zetcomClient.searchModule('Object', searchQuery)).rejects.toThrow('Search failed: 500 Internal Server Error');
    });
  });

  describe('validateConfig', () => {
    it('should validate configuration correctly', () => {
      const validation = zetcomClient.validateConfig();
      
      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });
  });

  describe('getBaseUrl', () => {
    it('should return the correct base URL', () => {
      const baseUrl = zetcomClient.getBaseUrl();
      
      expect(baseUrl).toContain('mpzuerichkunsthaus.zetcom.app');
      expect(baseUrl).toContain('ria-ws/application');
      expect(baseUrl).not.toContain('/v/');
    });
  });
});
