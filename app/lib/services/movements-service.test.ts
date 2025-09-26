import { getDb } from '@/ingest/mongodb/config';
import { MovementsService } from './movements-service';

// Mock dependencies
jest.mock('@/ingest/mongodb/config');
jest.mock('next/cache', () => ({
  unstable_cache: jest.fn(fn => fn),
}));
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
    debug: jest.fn(),
  },
}));

describe('MovementsService', () => {
  const mockGetDb = getDb as jest.MockedFunction<typeof getDb>;

  let service: MovementsService;
  let mockCollection: any;
  let mockArtworksCollection: any;

  const mockMovements = [
    {
      _id: '1',
      name_de: 'Impressionism',
      name_en: 'Impressionism',
      nodeId: 'impressionism',
    },
    {
      _id: '2',
      name_de: 'Cubism',
      name_en: 'Cubism',
      nodeId: 'cubism',
    },
  ];

  const mockMovementCounts = [
    { _id: 'Impressionism', count: 10 },
    { _id: 'Cubism', count: 5 },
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
        if (name === 'artistic_movements') return mockCollection;
        if (name === 'artworks') return mockArtworksCollection;
        return mockCollection;
      }),
    } as any);

    service = new MovementsService();
  });

  describe('getMovementsWithCounts', () => {
    it('should return movements with counts from database', async () => {
      mockCollection.toArray.mockResolvedValue(mockMovements);
      mockArtworksCollection.toArray.mockResolvedValue(mockMovementCounts);

      const result = await service.getMovementsWithCounts();

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 'impressionism',
        name: 'Impressionism',
        count: 10,
      });
      expect(result[1]).toEqual({
        id: 'cubism',
        name: 'Cubism',
        count: 5,
      });
    });

    it('should return empty array when no movements found', async () => {
      mockCollection.toArray.mockResolvedValue([]);

      const result = await service.getMovementsWithCounts();

      expect(result).toEqual([]);
    });

    it('should handle database errors', async () => {
      const dbError = new Error('Database failed');
      mockCollection.toArray.mockRejectedValue(dbError);

      await expect(service.getMovementsWithCounts()).rejects.toThrow(
        'Failed to fetch movements with counts'
      );
    });

    it('should sort movements by count descending, then name ascending', async () => {
      const unsortedMovements = [
        { _id: '1', name_de: 'Cubism', nodeId: 'cubism' },
        { _id: '2', name_de: 'Impressionism', nodeId: 'impressionism' },
        { _id: '3', name_de: 'Abstract', nodeId: 'abstract' },
      ];

      const unsortedCounts = [
        { _id: 'Impressionism', count: 10 },
        { _id: 'Cubism', count: 5 },
        { _id: 'Abstract', count: 5 },
      ];

      mockCollection.toArray.mockResolvedValue(unsortedMovements);
      mockArtworksCollection.toArray.mockResolvedValue(unsortedCounts);

      const result = await service.getMovementsWithCounts();

      expect(result[0].name).toBe('Impressionism');
      expect(result[0].count).toBe(10);
      expect(result[1].name).toBe('Abstract');
      expect(result[1].count).toBe(5);
      expect(result[2].name).toBe('Cubism');
      expect(result[2].count).toBe(5);
    });
  });
});
