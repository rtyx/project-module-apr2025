import { PersonsService } from '@/app/lib/services/persons-service';
import { Person } from '@/app/types/person';
import { NextRequest } from 'next/server';
import { PersonsController } from './persons-controller';

// Mock dependencies
jest.mock('@/app/lib/services/persons-service');

describe('PersonsController', () => {
  const mockService = {
    getPersonById: jest.fn(),
    getPersonName: jest.fn(),
    searchPersons: jest.fn(),
  } as unknown as jest.Mocked<PersonsService>;

  let controller: PersonsController;

  const createMockRequest = (url = 'http://localhost:3000/api/en/persons/123') => {
    return new NextRequest(url);
  };

  beforeEach(() => {
    controller = new PersonsController(mockService);
    jest.clearAllMocks();
  });

  describe('getPersonById', () => {
    const mockPerson: Person = {
      id: 123,
      name: 'Pablo Picasso',
      firstName: 'Pablo',
      lastName: 'Picasso',
      dates: '1881 Malaga – 1973 Mougins',
      nameSort: 'Pablo Picasso',
      externalUrls: [],
      artworksRef: {
        module: 'Object',
        totalSizeLnu: 0,
        items: [],
      },
      personsRef: {
        module: 'Person',
        totalSizeLnu: 0,
        items: [],
      },
    };

    it('should return person successfully', async () => {
      mockService.getPersonById.mockResolvedValue({
        found: true,
        person: mockPerson,
      });

      const request = createMockRequest();
      const response = await controller.getPersonById(request, '123', 'en');
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toEqual(mockPerson);
    });

    it('should return 404 when person not found', async () => {
      mockService.getPersonById.mockResolvedValue({
        found: false,
        person: null,
      });

      const request = createMockRequest();
      const response = await controller.getPersonById(request, '999', 'en');
      const responseData = await response.json();

      expect(response.status).toBe(404);
      expect(responseData.error).toBe('Person not found');
    });

    it('should handle service errors', async () => {
      const serviceError = new Error('Service failed');
      mockService.getPersonById.mockRejectedValue(serviceError);

      const request = createMockRequest();
      const response = await controller.getPersonById(request, '123', 'en');
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Internal server error');
    });
  });

  describe('searchPersons', () => {
    const mockSearchResult = [
      {
        id: 123,
        name: 'Pablo Picasso',
        first: 'Pablo',
        last: 'Picasso',
        birthDate: null,
        deathDate: null,
        sortName: 'Pablo Picasso',
      },
    ];

    it('should return search results successfully', async () => {
      mockService.searchPersons.mockResolvedValue(mockSearchResult);

      const request = createMockRequest('http://localhost:3000/api/en/persons?q=picasso');
      const response = await controller.searchPersons(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toEqual(mockSearchResult);
    });

    it('should handle service errors', async () => {
      const serviceError = new Error('Search service failed');
      mockService.searchPersons.mockRejectedValue(serviceError);

      const request = createMockRequest();
      const response = await controller.searchPersons(request);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Internal server error');
    });
  });
});
