import { zetcomClient } from '../../app/lib/zetcom/client';

describe('ZetcomClient', () => {
  describe('getArtworkById', () => {
    it('should retrieve artwork data for ID 4161', async () => {
      const artworkData = await zetcomClient.getArtworkById('4161');
      
      expect(artworkData).toBeDefined();
      expect(typeof artworkData).toBe('string');
      expect(artworkData).toContain('<?xml');
      expect(artworkData).toContain('Tête qui regarde');
      expect(artworkData).toContain('Alberto Giacometti');
      expect(artworkData).toContain('1928');
    });

    it('should handle invalid artwork ID gracefully', async () => {
      await expect(zetcomClient.getArtworkById('999999')).rejects.toThrow();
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
