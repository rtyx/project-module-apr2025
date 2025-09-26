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
    };

    mockGetDb.mockResolvedValue({
      collection: jest.fn().mockImplementation((name: string) => {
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

      expect(result).toEqual([
        { id: 'landscape', name: 'Landscape', count: 15 },
        { id: 'portrait', name: 'Portrait', count: 8 },
      ]);
    });

    it('should handle database errors', async () => {
      mockCollection.toArray.mockRejectedValue(new Error('Database error'));

      await expect(service.getKeywordsWithCounts()).rejects.toThrow(
        'Failed to fetch keywords with counts'
      );
    });
  });
});
