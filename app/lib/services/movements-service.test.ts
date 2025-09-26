import { getDb } from '@/ingest/mongodb/config';
import { MovementsService } from './movements-service';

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

describe('MovementsService', () => {
  const mockGetDb = getDb as jest.MockedFunction<typeof getDb>;

  let service: MovementsService;
  let mockCollection: any;
  let mockArtworksCollection: any;

  const mockMovements = [
    {
      _id: '1',
      name_de: 'Kubismus',
      name_en: 'Cubism',
      nodeId: 'cubism',
    },
    {
      _id: '2',
      name_de: 'Impressionismus',
      name_en: 'Impressionism',
      nodeId: 'impressionism',
    },
  ];

  const mockMovementCounts = [
    { _id: 'Cubism', count: 25 },
    { _id: 'Impressionism', count: 18 },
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
        if (name === 'movements') return mockCollection;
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
      expect(result).toEqual(
        expect.arrayContaining([
          { id: 'cubism', name: 'Kubismus', count: 0 },
          { id: 'impressionism', name: 'Impressionismus', count: 0 },
        ])
      );
    });

    it('should handle database errors', async () => {
      mockCollection.toArray.mockRejectedValue(new Error('Database error'));

      await expect(service.getMovementsWithCounts()).rejects.toThrow(
        'Failed to fetch movements with counts'
      );
    });
  });
});
