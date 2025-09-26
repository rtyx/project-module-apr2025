import { getDb } from '@/ingest/mongodb/config';
import { KeywordsService } from './keywords-service';

// Mock dependencies
jest.mock('@/ingest/mongodb/config');
jest.mock('next/cache', () => ({
  unstable_cache: jest.fn(fn => fn),
  revalidateTag: jest.fn(),
}));
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
    debug: jest.fn(),
  },
}));

describe('KeywordsService', () => {
  const mockGetDb = getDb as jest.MockedFunction<typeof getDb>;

  let service: KeywordsService;
  let mockCollection: any;
  let mockArtworksCollection: any;

  const mockKeywords = [
    {
      _id: '1',
      name_de: 'Landscape',
      name_en: 'Landscape',
      nodeId: 'landscape',
    },
    {
      _id: '2',
      name_de: 'Portrait',
      name_en: 'Portrait',
      nodeId: 'portrait',
    },
  ];

  const mockKeywordCounts = [
    { _id: 'Landscape', count: 15 },
    { _id: 'Portrait', count: 8 },
  ];

  beforeEach(() => {
    jest.clearAllMocks();

    mockCollection = {
      find: jest.fn().mockReturnThis(),
      toArray: jest.fn(),
      findOne: jest.fn(),
    };

    mockArtworksCollection = {
      aggregate: jest.fn().mockReturnThis(),
      toArray: jest.fn(),
      countDocuments: jest.fn(),
    };

    mockGetDb.mockResolvedValue({
      collection: jest.fn(name => {
        if (name === 'keywords') return mockCollection;
        if (name === 'artworks') return mockArtworksCollection;
        return mockCollection;
      }),
    } as any);

    service = new KeywordsService();
  });

  describe('getKeywordsWithCounts', () => {
    it('should return keywords with counts from database', async () => {
      mockCollection.toArray.mockResolvedValue(mockKeywords);
      mockArtworksCollection.toArray.mockResolvedValue(mockKeywordCounts);

      const result = await service.getKeywordsWithCounts();

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 'landscape',
        name: 'Landscape',
        count: 15,
      });
      expect(result[1]).toEqual({
        id: 'portrait',
        name: 'Portrait',
        count: 8,
      });
    });

    it('should return empty array when no keywords found', async () => {
      mockCollection.toArray.mockResolvedValue([]);

      const result = await service.getKeywordsWithCounts();

      expect(result).toEqual([]);
    });

    it('should handle database errors', async () => {
      const dbError = new Error('Database failed');
      mockCollection.toArray.mockRejectedValue(dbError);

      await expect(service.getKeywordsWithCounts()).rejects.toThrow(
        'Failed to fetch keywords with counts'
      );
    });

    it('should sort keywords by count descending, then name ascending', async () => {
      const unsortedKeywords = [
        { _id: '1', name_de: 'Portrait', nodeId: 'portrait' },
        { _id: '2', name_de: 'Landscape', nodeId: 'landscape' },
        { _id: '3', name_de: 'Abstract', nodeId: 'abstract' },
      ];

      const unsortedCounts = [
        { _id: 'Landscape', count: 15 },
        { _id: 'Portrait', count: 8 },
        { _id: 'Abstract', count: 8 },
      ];

      mockCollection.toArray.mockResolvedValue(unsortedKeywords);
      mockArtworksCollection.toArray.mockResolvedValue(unsortedCounts);

      const result = await service.getKeywordsWithCounts();

      expect(result[0].name).toBe('Landscape');
      expect(result[0].count).toBe(15);
      expect(result[1].name).toBe('Abstract');
      expect(result[1].count).toBe(8);
      expect(result[2].name).toBe('Portrait');
      expect(result[2].count).toBe(8);
    });
  });
});
