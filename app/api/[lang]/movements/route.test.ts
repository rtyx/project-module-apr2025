import { GET } from '@/app/api/[lang]/movements/route';
import { getDb } from '@/ingest/mongodb/config';
import { NextRequest } from 'next/server';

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

describe('/api/[lang]/movements API Route', () => {
  const mockFind = jest.fn();
  const mockToArray = jest.fn();
  const mockCountDocuments = jest.fn();
  const mockCollection = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    mockCollection.mockImplementation((name: string) => {
      if (name === 'artistic_movements') {
        return {
          find: mockFind,
        };
      }
      if (name === 'artworks') {
        return {
          countDocuments: mockCountDocuments,
        };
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

  const createMockRequest = (lang: string = 'en') => {
    return new NextRequest(`http://localhost:3000/api/${lang}/movements`);
  };

  const createMockContext = (lang: string) => ({
    params: Promise.resolve({ lang }),
  });

  describe('Successful movements retrieval', () => {
    it('should return movements with counts sorted by count descending', async () => {
      const mockMovements = [
        {
          _id: '1',
          name_en: 'Impressionism',
          name_de: 'Impressionismus',
          nodeId: 'imp1',
        },
        { _id: '2', name_en: 'Cubism', name_de: 'Kubismus', nodeId: 'cub1' },
        {
          _id: '3',
          name_en: 'Expressionism',
          name_de: 'Expressionismus',
          nodeId: 'exp1',
        },
      ];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments
        .mockResolvedValueOnce(15) // Impressionism
        .mockResolvedValueOnce(25) // Cubism
        .mockResolvedValueOnce(10); // Expressionism

      const request = createMockRequest('de');
      const response = await GET(request, createMockContext('de'));
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({
        data: [
          { id: 'cub1', name: 'Kubismus', count: 25 },
          { id: 'imp1', name: 'Impressionismus', count: 15 },
          { id: 'exp1', name: 'Expressionismus', count: 10 },
        ],
      });

      expect(mockFind).toHaveBeenCalledWith({});
      expect(mockCountDocuments).toHaveBeenCalledTimes(3);
    });

    it('should sort movements alphabetically when counts are equal', async () => {
      const mockMovements = [
        { _id: '1', name_en: 'Zen', name_de: 'Zen', nodeId: 'zen1' },
        { _id: '2', name_en: 'Abstract', name_de: 'Abstrakt', nodeId: 'abs1' },
        { _id: '3', name_en: 'Modern', name_de: 'Modern', nodeId: 'mod1' },
      ];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments
        .mockResolvedValue(5) // Same count for all
        .mockResolvedValue(5)
        .mockResolvedValue(5);

      const request = createMockRequest('de');
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.data).toEqual([
        { id: 'abs1', name: 'Abstrakt', count: 5 },
        { id: 'mod1', name: 'Modern', count: 5 },
        { id: 'zen1', name: 'Zen', count: 5 },
      ]);
    });

    it('should use name_de as fallback id when nodeId is missing', async () => {
      const mockMovements = [
        { _id: '1', name_en: 'Impressionism', name_de: 'Impressionismus' }, // No nodeId
      ];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments.mockResolvedValue(8);

      const request = createMockRequest('de');
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({
        data: [{ id: 'Impressionismus', name: 'Impressionismus', count: 8 }],
      });
    });

    it('should handle movements with zero artworks', async () => {
      const mockMovements = [
        {
          _id: '1',
          name_en: 'Unknown Style',
          name_de: 'Unbekannter Stil',
          nodeId: 'unk1',
        },
      ];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments.mockResolvedValue(0);

      const request = createMockRequest('de');
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({
        data: [{ id: 'unk1', name: 'Unbekannter Stil', count: 0 }],
      });
    });

    it('should return empty array when no movements found', async () => {
      mockToArray.mockResolvedValue([]);

      const request = createMockRequest('en');
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual({ data: [] });
    });
  });

  describe('Caching headers', () => {
    it('should set appropriate cache headers', async () => {
      const mockMovements = [{ _id: '1', name_en: 'Test', name_de: 'Test', nodeId: 'test1' }];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments.mockResolvedValue(1);

      const request = createMockRequest('en');
      const response = await GET(request, createMockContext('en'));

      expect(response.headers.get('Cache-Control')).toBe('public, max-age=3600, s-maxage=7200');
      expect(response.headers.get('ETag')).toMatch(/^artistic-movements-\d+$/);
    });

    it('should include ETag header with timestamp', async () => {
      const mockMovements = [{ _id: '1', name_en: 'Test', name_de: 'Test', nodeId: 'test1' }];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments.mockResolvedValue(1);

      const beforeTime = Date.now();
      const request = createMockRequest('en');
      const response = await GET(request, createMockContext('en'));
      const afterTime = Date.now();

      const etag = response.headers.get('ETag');
      expect(etag).toBeTruthy();

      const timestamp = parseInt(etag!.replace('artistic-movements-', ''));
      expect(timestamp).toBeGreaterThanOrEqual(beforeTime);
      expect(timestamp).toBeLessThanOrEqual(afterTime);
    });
  });

  describe('Database query structure', () => {
    it('should query artworks collection with correct movement filter', async () => {
      const mockMovements = [{ _id: '1', name_en: 'Baroque', name_de: 'Barock', nodeId: 'bar1' }];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments.mockResolvedValue(12);

      const request = createMockRequest('de');
      await GET(request, createMockContext('de'));

      expect(mockCountDocuments).toHaveBeenCalledWith({
        ObjContentDescriptionGrp: {
          $elemMatch: {
            'ObjArtisticCurrencVoc.LabelTxt_de': 'Barock',
          },
        },
      });
    });

    it('should call collections with correct names', async () => {
      const mockMovements = [{ _id: '1', name_en: 'Test', name_de: 'Test', nodeId: 'test1' }];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments.mockResolvedValue(1);

      const request = createMockRequest('en');
      await GET(request, createMockContext('de'));

      expect(mockCollection).toHaveBeenCalledWith('artistic_movements');
      expect(mockCollection).toHaveBeenCalledWith('artworks');
    });

    it('should handle multiple movements with different German names', async () => {
      const mockMovements = [
        {
          _id: '1',
          name_en: 'Romanticism',
          name_de: 'Romantik',
          nodeId: 'rom1',
        },
        { _id: '2', name_en: 'Realism', name_de: 'Realismus', nodeId: 'real1' },
      ];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments.mockResolvedValueOnce(8).mockResolvedValueOnce(12);

      const request = createMockRequest('de');
      await GET(request, createMockContext('de'));

      expect(mockCountDocuments).toHaveBeenNthCalledWith(1, {
        ObjContentDescriptionGrp: {
          $elemMatch: {
            'ObjArtisticCurrencVoc.LabelTxt_de': 'Romantik',
          },
        },
      });

      expect(mockCountDocuments).toHaveBeenNthCalledWith(2, {
        ObjContentDescriptionGrp: {
          $elemMatch: {
            'ObjArtisticCurrencVoc.LabelTxt_de': 'Realismus',
          },
        },
      });
    });
  });

  describe('Error handling', () => {
    it('should return 500 when database connection fails', async () => {
      mockGetDb.mockRejectedValue(new Error('Database connection failed'));

      const request = createMockRequest('en');
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Failed to fetch artistic movements' });
    });

    it('should return 500 when movements collection query fails', async () => {
      mockToArray.mockRejectedValue(new Error('Query failed'));

      const request = createMockRequest('en');
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Failed to fetch artistic movements' });
    });

    it('should return 500 when artwork count query fails', async () => {
      const mockMovements = [{ _id: '1', name_en: 'Test', name_de: 'Test', nodeId: 'test1' }];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments.mockRejectedValue(new Error('Count query failed'));

      const request = createMockRequest('en');
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Failed to fetch artistic movements' });
    });

    it('should handle partial failure in count queries', async () => {
      const mockMovements = [
        { _id: '1', name_en: 'Test1', name_de: 'Test1', nodeId: 'test1' },
        { _id: '2', name_en: 'Test2', name_de: 'Test2', nodeId: 'test2' },
      ];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments
        .mockResolvedValueOnce(5)
        .mockRejectedValueOnce(new Error('Second count failed'));

      const request = createMockRequest('en');
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Failed to fetch artistic movements' });
    });

    it('should handle invalid collection responses', async () => {
      mockCollection.mockImplementation(() => {
        throw new Error('Invalid collection');
      });

      const request = createMockRequest('en');
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Failed to fetch artistic movements' });
    });
  });

  describe('Language parameter handling', () => {
    it('should work with English language parameter', async () => {
      const mockMovements = [
        {
          _id: '1',
          name_en: 'Impressionism',
          name_de: 'Impressionismus',
          nodeId: 'imp1',
        },
      ];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments.mockResolvedValue(5);

      const request = createMockRequest('en');
      const response = await GET(request, createMockContext('en'));

      expect(response.status).toBe(200);
      // Note: The route uses German names regardless of language parameter
      expect(mockCountDocuments).toHaveBeenCalledWith({
        ObjContentDescriptionGrp: {
          $elemMatch: {
            'ObjArtisticCurrencVoc.LabelTxt_de': 'Impressionismus',
          },
        },
      });
    });

    it('should work with German language parameter', async () => {
      const mockMovements = [{ _id: '1', name_en: 'Cubism', name_de: 'Kubismus', nodeId: 'cub1' }];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments.mockResolvedValue(3);

      const request = createMockRequest('de');
      const response = await GET(request, createMockContext('en'));

      expect(response.status).toBe(200);
      expect(mockCountDocuments).toHaveBeenCalledWith({
        ObjContentDescriptionGrp: {
          $elemMatch: {
            'ObjArtisticCurrencVoc.LabelTxt_de': 'Kubismus',
          },
        },
      });
    });

    it('should work with other language parameters', async () => {
      const mockMovements = [{ _id: '1', name_en: 'Modern', name_de: 'Modern', nodeId: 'mod1' }];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments.mockResolvedValue(1);

      const request = createMockRequest('fr');
      const response = await GET(request, createMockContext('en'));

      expect(response.status).toBe(200);
      // Should still use German names for database queries
      expect(mockCountDocuments).toHaveBeenCalledWith({
        ObjContentDescriptionGrp: {
          $elemMatch: {
            'ObjArtisticCurrencVoc.LabelTxt_de': 'Modern',
          },
        },
      });
    });
  });

  describe('Edge cases and data integrity', () => {
    it('should handle movements with missing name_de', async () => {
      const mockMovements = [
        { _id: '1', name_en: 'Abstract', nodeId: 'abs1' }, // Missing name_de
      ];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments.mockResolvedValue(2);

      const request = createMockRequest('de');
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.data[0].name).toBeUndefined(); // name_de is undefined
    });

    it('should handle movements with empty string names', async () => {
      const mockMovements = [{ _id: '1', name_en: '', name_de: '', nodeId: 'empty1' }];

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments.mockResolvedValue(1);

      const request = createMockRequest('de');
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.data[0].name).toBe('');
    });

    it('should handle large number of movements efficiently', async () => {
      const mockMovements = Array.from({ length: 100 }, (_, i) => ({
        _id: `${i}`,
        name_en: `Movement ${i}`,
        name_de: `Bewegung ${i}`,
        nodeId: `mov${i}`,
      }));

      mockToArray.mockResolvedValue(mockMovements);
      mockCountDocuments.mockImplementation(() => Promise.resolve(Math.floor(Math.random() * 50)));

      const request = createMockRequest('de');
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.data).toHaveLength(100);
      expect(mockCountDocuments).toHaveBeenCalledTimes(100);
    });

    it('should handle concurrent count queries correctly', async () => {
      const mockMovements = [
        { _id: '1', name_en: 'A', name_de: 'A', nodeId: 'a1' },
        { _id: '2', name_en: 'B', name_de: 'B', nodeId: 'b1' },
        { _id: '3', name_en: 'C', name_de: 'C', nodeId: 'c1' },
      ];

      mockToArray.mockResolvedValue(mockMovements);

      // Mock different count values without delays
      mockCountDocuments
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(20)
        .mockResolvedValueOnce(5);

      const request = createMockRequest('de');
      const response = await GET(request, createMockContext('en'));
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.data).toEqual([
        { id: 'b1', name: 'B', count: 20 },
        { id: 'a1', name: 'A', count: 10 },
        { id: 'c1', name: 'C', count: 5 },
      ]);
    }, 10000);
  });
});
