/**
 * Unit tests for ArtworkRepository
 */

import { ArtworkRepository } from './artwork-repository';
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

describe('ArtworkRepository', () => {
  let repository: ArtworkRepository;
  let mockCollection: any;

  beforeEach(() => {
    repository = new ArtworkRepository();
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
    it('should return artwork when found', async () => {
      const mockRawArtwork = {
        Id: 123,
        ObjTitleTxt: 'Test Artwork',
        __lastModified: '2023-01-01T00:00:00Z',
        _id: { $oid: '507f1f77bcf86cd799439011' },
      };

      mockCollection.findOne.mockResolvedValue(mockRawArtwork);

      const result = await repository.findById({
        id: 123,
        lang: 'en' as Lang,
      });

      expect(result.found).toBe(true);
      expect(result.artwork).toBeDefined();
      expect(result.artwork?.id).toBe(123);
      expect(mockCollection.findOne).toHaveBeenCalledWith({ Id: 123 });
    });

    it('should return not found when artwork does not exist', async () => {
      mockCollection.findOne.mockResolvedValue(null);

      const result = await repository.findById({
        id: 999,
        lang: 'en' as Lang,
      });

      expect(result.found).toBe(false);
      expect(result.artwork).toBeNull();
    });

    it('should handle database errors', async () => {
      const error = new Error('Database connection failed');
      mockCollection.findOne.mockRejectedValue(error);

      await expect(
        repository.findById({
          id: 123,
          lang: 'en' as Lang,
        })
      ).rejects.toThrow('Database connection failed');
    });
  });

  describe('findByIds', () => {
    it('should return multiple artworks when found', async () => {
      const mockRawArtworks = [
        {
          Id: 123,
          ObjTitleTxt: 'Test Artwork 1',
          __lastModified: '2023-01-01T00:00:00Z',
          _id: { $oid: '507f1f77bcf86cd799439011' },
        },
        {
          Id: 124,
          ObjTitleTxt: 'Test Artwork 2',
          __lastModified: '2023-01-02T00:00:00Z',
          _id: { $oid: '507f1f77bcf86cd799439012' },
        },
      ];

      mockCollection.find().toArray.mockResolvedValue(mockRawArtworks);

      const result = await repository.findByIds({
        ids: [123, 124],
        lang: 'en' as Lang,
      });

      expect(result.total).toBe(2);
      expect(result.artworks).toHaveLength(2);
      expect(result.artworks[0].id).toBe(123);
      expect(result.artworks[1].id).toBe(124);
      expect(mockCollection.find).toHaveBeenCalledWith({
        Id: { $in: [123, 124] },
      });
    });

    it('should return empty array when no IDs provided', async () => {
      const result = await repository.findByIds({
        ids: [],
        lang: 'en' as Lang,
      });

      expect(result.total).toBe(0);
      expect(result.artworks).toHaveLength(0);
      expect(mockCollection.find).not.toHaveBeenCalled();
    });

    it('should filter out failed transformations', async () => {
      const mockRawArtworks = [
        {
          Id: 123,
          ObjTitleTxt: 'Valid Artwork',
          __lastModified: '2023-01-01T00:00:00Z',
          _id: { $oid: '507f1f77bcf86cd799439011' },
        },
        {
          // Invalid artwork data - missing required Id field
          __lastModified: '2023-01-02T00:00:00Z',
        },
      ];

      mockCollection.find().toArray.mockResolvedValue(mockRawArtworks);

      const result = await repository.findByIds({
        ids: [123, 124],
        lang: 'en' as Lang,
      });

      expect(result.total).toBe(1);
      expect(result.artworks).toHaveLength(1);
      expect(result.artworks[0].id).toBe(123);
    });

    it('should handle database errors', async () => {
      const error = new Error('Database connection failed');
      mockCollection.find().toArray.mockRejectedValue(error);

      await expect(
        repository.findByIds({
          ids: [123, 124],
          lang: 'en' as Lang,
        })
      ).rejects.toThrow('Database connection failed');
    });
  });
});
