import { Lang } from '@/app/lib/mappers';
import { PersonRepository } from '@/app/lib/repositories/person-repository';
import { PersonsService } from '@/app/lib/services/persons-service';
import { Person } from '@/app/types/person';
import { getCollection } from '@/ingest/mongodb/config';
import { Collection } from 'mongodb';

// Create a proper mock type for MongoDB Collection
type MockCollection = Partial<Collection> & {
  find: jest.MockedFunction<Collection['find']>;
};

// Mock the person repository
jest.mock('@/app/lib/repositories/person-repository', () => ({
  PersonRepository: jest.fn().mockImplementation(() => ({
    findById: jest.fn(),
  })),
}));

// Mock the MongoDB collection
jest.mock('@/ingest/mongodb/config', () => ({
  getCollection: jest.fn(),
}));

// Mock the logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
  },
}));

// Mock Next.js cache
jest.mock('next/cache', () => ({
  unstable_cache: jest.fn(fn => fn),
}));

describe('PersonsService', () => {
  let personsService: PersonsService;
  let mockPersonRepository: jest.Mocked<PersonRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    const personRepository = new PersonRepository();
    personsService = new PersonsService(personRepository);
    mockPersonRepository = personRepository as jest.Mocked<PersonRepository>;
  });

  describe('getPersonById', () => {
    it('should return person data when found', async () => {
      const mockPerson: Person = {
        id: 123,
        name: 'Pablo Picasso',
        firstName: 'Pablo',
        lastName: 'Picasso',
        dates: '1881-1973',
        nameSort: 'Picasso, Pablo',
        externalUrls: [],
        artworksRef: {
          module: 'Artwork',
          totalSizeLnu: 0,
          items: [],
        },
        personsRef: {
          module: 'Person',
          totalSizeLnu: 0,
          items: [],
        },
      };

      mockPersonRepository.findById.mockResolvedValue({
        found: true,
        person: mockPerson,
      });

      const result = await personsService.getPersonById(123, 'en' as Lang);

      expect(mockPersonRepository.findById).toHaveBeenCalledWith({ id: 123, lang: 'en' });
      expect(result).toEqual({
        found: true,
        person: mockPerson,
      });
    });

    it('should handle person not found', async () => {
      mockPersonRepository.findById.mockResolvedValue({
        found: false,
        person: null,
      });

      const result = await personsService.getPersonById(999, 'en' as Lang);

      expect(mockPersonRepository.findById).toHaveBeenCalledWith({ id: 999, lang: 'en' });
      expect(result).toEqual({
        found: false,
        person: null,
      });
    });

    it('should handle repository errors', async () => {
      const error = new Error('Database connection failed');
      mockPersonRepository.findById.mockRejectedValue(error);

      await expect(personsService.getPersonById(123, 'en' as Lang)).rejects.toThrow(error);
    });
  });

  describe('getPersonName', () => {
    it('should return formatted person name', async () => {
      const mockPerson: Person = {
        id: 123,
        name: 'Pablo Picasso',
        firstName: 'Pablo',
        lastName: 'Picasso',
        dates: '1881–1973', // Using en-dash as expected by the regex
        nameSort: 'Picasso, Pablo',
        externalUrls: [],
        artworksRef: {
          module: 'Artwork',
          totalSizeLnu: 0,
          items: [],
        },
        personsRef: {
          module: 'Person',
          totalSizeLnu: 0,
          items: [],
        },
      };

      mockPersonRepository.findById.mockResolvedValue({
        found: true,
        person: mockPerson,
      });

      const result = await personsService.getPersonName(123, 'en' as Lang);

      expect(result).toEqual({
        id: 123,
        name: 'Pablo Picasso (1881-1973)',
      });
    });

    it('should handle person without dates', async () => {
      const mockPerson: Person = {
        id: 123,
        name: 'Pablo Picasso',
        firstName: 'Pablo',
        lastName: 'Picasso',
        dates: '',
        nameSort: 'Picasso, Pablo',
        externalUrls: [],
        artworksRef: {
          module: 'Artwork',
          totalSizeLnu: 0,
          items: [],
        },
        personsRef: {
          module: 'Person',
          totalSizeLnu: 0,
          items: [],
        },
      };

      mockPersonRepository.findById.mockResolvedValue({
        found: true,
        person: mockPerson,
      });

      const result = await personsService.getPersonName(123, 'en' as Lang);

      expect(result).toEqual({
        id: 123,
        name: 'Pablo Picasso',
      });
    });

    it('should throw error when person not found', async () => {
      mockPersonRepository.findById.mockResolvedValue({
        found: false,
        person: null,
      });

      await expect(personsService.getPersonName(999, 'en' as Lang)).rejects.toThrow(
        'Person with ID 999 does not exist in the database'
      );
    });
  });

  describe('searchPersons', () => {
    it('should search persons with query', async () => {
      const mockPersons = [
        {
          Id: 123,
          PerPersonTxt_en: 'Pablo Picasso',
          PerFirstNameTxt: 'Pablo',
          PerLastNameTxt: 'Picasso',
          PerPersonSortTxt: 'Picasso, Pablo',
          PerBirthYearTxt: 1881,
          PerDeathYearTxt: 1973,
          PerDateTxt_en: '1881–1973', // Using en-dash as expected by the regex
        },
      ];

      const mockCollection: MockCollection = {
        find: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnValue({
            limit: jest.fn().mockReturnValue({
              toArray: jest.fn().mockResolvedValue(mockPersons),
            }),
          }),
        }),
      };
      jest.mocked(getCollection).mockResolvedValue(mockCollection as Collection);

      const result = await personsService.searchPersons('picasso', 10);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: 123,
        name: 'Pablo Picasso (1881-1973)',
        first: 'Pablo',
        last: 'Picasso',
        birthDate: '1881',
        deathDate: '1973',
        sortName: 'Picasso, Pablo',
      });
    });

    it('should handle empty query', async () => {
      const mockPersons: Person[] = [];

      const mockCollection: MockCollection = {
        find: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnValue({
            limit: jest.fn().mockReturnValue({
              toArray: jest.fn().mockResolvedValue(mockPersons),
            }),
          }),
        }),
      };
      jest.mocked(getCollection).mockResolvedValue(mockCollection as Collection);

      const result = await personsService.searchPersons('', 20);

      expect(result).toEqual([]);
    });

    it('should handle database errors', async () => {
      jest.mocked(getCollection).mockRejectedValue(new Error('Database connection failed'));

      await expect(personsService.searchPersons('picasso', 10)).rejects.toThrow(
        'Failed to search persons'
      );
    });
  });
});
