/**
 * Unit tests for PersonRepository
 */

import { PersonRepository } from './person-repository';
import { getCollection } from '@/ingest/mongodb/config';
import { Lang } from '@/rag/types';

// Mock the MongoDB collection
jest.mock('@/ingest/mongodb/config');
const mockGetCollection = getCollection as jest.MockedFunction<
  typeof getCollection
>;

// Mock the logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

describe('PersonRepository', () => {
  let repository: PersonRepository;
  let mockCollection: any;

  beforeEach(() => {
    repository = new PersonRepository();
    mockCollection = {
      findOne: jest.fn(),
      find: jest.fn().mockReturnValue({
        toArray: jest.fn(),
      }),
    };
    mockGetCollection.mockResolvedValue(mockCollection);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('should return person when found', async () => {
      const mockRawPerson = {
        Id: 456,
        PerPersonTxt_de: 'Test Person',
        PerPersonTxt_en: 'Test Person',
        PerPersonSortTxt: 'Person, Test',
        __lastModified: '2023-01-01T00:00:00Z',
      };

      mockCollection.findOne.mockResolvedValue(mockRawPerson);

      const result = await repository.findById({
        id: 456,
        lang: 'en' as Lang,
      });

      expect(result.found).toBe(true);
      expect(result.person).toBeDefined();
      expect(result.person?.id).toBe(456);
      expect(mockCollection.findOne).toHaveBeenCalledWith({ Id: 456 });
    });

    it('should return not found when person does not exist', async () => {
      mockCollection.findOne.mockResolvedValue(null);

      const result = await repository.findById({
        id: 999,
        lang: 'en' as Lang,
      });

      expect(result.found).toBe(false);
      expect(result.person).toBeNull();
    });

    it('should handle database errors', async () => {
      const error = new Error('Database connection failed');
      mockCollection.findOne.mockRejectedValue(error);

      await expect(
        repository.findById({
          id: 456,
          lang: 'en' as Lang,
        })
      ).rejects.toThrow('Database connection failed');
    });
  });

  describe('findByIds', () => {
    it('should return multiple persons when found', async () => {
      const mockRawPersons = [
        {
          Id: 456,
          PerPersonTxt_de: 'Test Person 1',
          PerPersonTxt_en: 'Test Person 1',
          PerPersonSortTxt: 'Person, Test 1',
          __lastModified: '2023-01-01T00:00:00Z',
        },
        {
          Id: 457,
          PerPersonTxt_de: 'Test Person 2',
          PerPersonTxt_en: 'Test Person 2',
          PerPersonSortTxt: 'Person, Test 2',
          __lastModified: '2023-01-02T00:00:00Z',
        },
      ];

      mockCollection.find().toArray.mockResolvedValue(mockRawPersons);

      const result = await repository.findByIds({
        ids: [456, 457],
        lang: 'en' as Lang,
      });

      expect(result.total).toBe(2);
      expect(result.persons).toHaveLength(2);
      expect(result.persons[0].id).toBe(456);
      expect(result.persons[1].id).toBe(457);
      expect(mockCollection.find).toHaveBeenCalledWith({
        Id: { $in: [456, 457] },
      });
    });

    it('should return empty array when no IDs provided', async () => {
      const result = await repository.findByIds({
        ids: [],
        lang: 'en' as Lang,
      });

      expect(result.total).toBe(0);
      expect(result.persons).toHaveLength(0);
      expect(mockCollection.find).not.toHaveBeenCalled();
    });

    it('should filter out failed transformations', async () => {
      const mockRawPersons = [
        {
          Id: 456,
          PerPersonTxt_de: 'Valid Person',
          PerPersonTxt_en: 'Valid Person',
          PerPersonSortTxt: 'Person, Valid',
          __lastModified: '2023-01-01T00:00:00Z',
        },
        {
          // Invalid person data - missing required Id field
          __lastModified: '2023-01-02T00:00:00Z',
        },
      ];

      mockCollection.find().toArray.mockResolvedValue(mockRawPersons);

      const result = await repository.findByIds({
        ids: [456, 457],
        lang: 'en' as Lang,
      });

      expect(result.total).toBe(1);
      expect(result.persons).toHaveLength(1);
      expect(result.persons[0].id).toBe(456);
    });

    it('should handle database errors', async () => {
      const error = new Error('Database connection failed');
      mockCollection.find().toArray.mockRejectedValue(error);

      await expect(
        repository.findByIds({
          ids: [456, 457],
          lang: 'en' as Lang,
        })
      ).rejects.toThrow('Database connection failed');
    });
  });
});
