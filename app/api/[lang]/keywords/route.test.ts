import { GET } from '@/app/api/[lang]/keywords/route';
import { getDb } from '@/ingest/mongodb/config';

// Mock MongoDB
jest.mock('@/ingest/mongodb/config', () => ({
  getDb: jest.fn(),
}));

// Mock the logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
  },
}));

const mockGetDb = getDb as jest.MockedFunction<typeof getDb>;

describe('/api/[lang]/keywords API Route', () => {
  const mockFind = jest.fn();
  const mockToArray = jest.fn();
  const mockCountDocuments = jest.fn();
  const mockCollection = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    mockCollection.mockImplementation((name: string) => {
      if (name === 'keywords') {
        return { find: mockFind };
      }
      if (name === 'artworks') {
        return { countDocuments: mockCountDocuments };
      }
      return {};
    });

    mockGetDb.mockResolvedValue({
      collection: mockCollection,
    } as any);

    mockFind.mockReturnValue({
      toArray: mockToArray,
    });
  });

  describe('Successful keywords retrieval', () => {
    it('should return keywords with counts sorted by count descending and handle various data scenarios', async () => {
      const mockKeywords = [
        { _id: '1', name_en: 'Landscape', name_de: 'Landschaft', nodeId: 'land1' },
        { _id: '2', name_en: 'Portrait', name_de: 'Porträt', nodeId: 'port1' },
        { _id: '3', name_en: 'Abstract', name_de: 'Abstrakt', nodeId: 'abs1' },
        { _id: '4', name_en: 'Still Life', name_de: 'Stillleben', nodeId: 'still1' },
        { _id: '5', name_en: 'Modern', name_de: 'Modern', nodeId: 'mod1' },
      ];

      mockToArray.mockResolvedValue(mockKeywords);
      mockCountDocuments
        .mockResolvedValueOnce(15) // Landscape
        .mockResolvedValueOnce(25) // Portrait
        .mockResolvedValueOnce(5) // Abstract
        .mockResolvedValueOnce(10) // Still Life
        .mockResolvedValueOnce(5); // Modern

      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({
        data: [
          { id: 'port1', name: 'Porträt', count: 25 },
          { id: 'land1', name: 'Landschaft', count: 15 },
          { id: 'still1', name: 'Stillleben', count: 10 },
          { id: 'abs1', name: 'Abstrakt', count: 5 },
          { id: 'mod1', name: 'Modern', count: 5 },
        ],
      });

      expect(mockFind).toHaveBeenCalledWith({});
      expect(mockCountDocuments).toHaveBeenCalledTimes(5);
    });

    it('should handle edge cases: empty results, missing nodeId, zero counts', async () => {
      // Test empty results
      mockToArray.mockResolvedValueOnce([]);
      let response = await GET();
      let data = await response.json();
      expect(response.status).toBe(200);
      expect(data).toEqual({ data: [] });

      // Test missing nodeId fallback
      const mockKeywordsWithMissingNodeId = [
        { _id: '1', name_en: 'Landscape', name_de: 'Landschaft' }, // No nodeId
      ];
      mockToArray.mockResolvedValueOnce(mockKeywordsWithMissingNodeId);
      mockCountDocuments.mockResolvedValueOnce(8);

      response = await GET();
      data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({
        data: [{ id: 'Landschaft', name: 'Landschaft', count: 8 }],
      });

      // Test zero count
      const mockKeywordsZeroCount = [
        { _id: '1', name_en: 'Unknown', name_de: 'Unbekannt', nodeId: 'unk1' },
      ];
      mockToArray.mockResolvedValueOnce(mockKeywordsZeroCount);
      mockCountDocuments.mockResolvedValueOnce(0);

      response = await GET();
      data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({
        data: [{ id: 'unk1', name: 'Unbekannt', count: 0 }],
      });
    });
  });

  describe('Caching and headers', () => {
    it('should set appropriate cache headers and ETag', async () => {
      const mockKeywords = [{ _id: '1', name_en: 'Test', name_de: 'Test', nodeId: 'test1' }];

      mockToArray.mockResolvedValue(mockKeywords);
      mockCountDocuments.mockResolvedValue(1);

      const beforeTime = Date.now();
      const response = await GET();
      const afterTime = Date.now();

      expect(response.headers.get('Cache-Control')).toBe('public, max-age=3600, s-maxage=7200');

      const etag = response.headers.get('ETag');
      expect(etag).toMatch(/^keywords-\d+$/);

      const timestamp = parseInt(etag!.replace('keywords-', ''));
      expect(timestamp).toBeGreaterThanOrEqual(beforeTime);
      expect(timestamp).toBeLessThanOrEqual(afterTime);
    });
  });

  describe('Database queries', () => {
    it('should query collections correctly and use German names for artwork filtering', async () => {
      const mockKeywords = [
        { _id: '1', name_en: 'Baroque', name_de: 'Barock', nodeId: 'bar1' },
        { _id: '2', name_en: 'Romantic', name_de: 'Romantisch', nodeId: 'rom1' },
      ];

      mockToArray.mockResolvedValue(mockKeywords);
      mockCountDocuments.mockResolvedValueOnce(12).mockResolvedValueOnce(8);

      await GET();

      expect(mockCollection).toHaveBeenCalledWith('keywords');
      expect(mockCollection).toHaveBeenCalledWith('artworks');

      expect(mockCountDocuments).toHaveBeenNthCalledWith(1, {
        ObjContentDescriptionGrp: {
          $elemMatch: {
            'ObjKeyWordVoc.LabelTxt_de': 'Barock',
          },
        },
      });

      expect(mockCountDocuments).toHaveBeenNthCalledWith(2, {
        ObjContentDescriptionGrp: {
          $elemMatch: {
            'ObjKeyWordVoc.LabelTxt_de': 'Romantisch',
          },
        },
      });
    });
  });

  describe('Error handling', () => {
    it('should return 500 for database connection failures', async () => {
      mockGetDb.mockRejectedValue(new Error('Database connection failed'));

      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Failed to fetch keywords' });
    });

    it('should return 500 for query failures', async () => {
      mockToArray.mockRejectedValue(new Error('Query failed'));

      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Failed to fetch keywords' });
    });

    it('should return 500 for count query failures', async () => {
      const mockKeywords = [{ _id: '1', name_en: 'Test', name_de: 'Test', nodeId: 'test1' }];

      mockToArray.mockResolvedValue(mockKeywords);
      mockCountDocuments.mockRejectedValue(new Error('Count query failed'));

      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Failed to fetch keywords' });
    });
  });
});
