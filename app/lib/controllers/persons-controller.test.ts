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
      expect(mockService.getPersonById).toHaveBeenCalledWith(123, 'en');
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
      expect(responseData.message).toBe('Person with ID 999 does not exist in the database');
    });

    it('should return 400 for missing person ID', async () => {
      const request = createMockRequest();
      const response = await controller.getPersonById(request, '', 'en');
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Person ID is required');
    });

    it('should return 400 for invalid person ID format', async () => {
      const request = createMockRequest();
      const response = await controller.getPersonById(request, 'invalid', 'en');
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Invalid person ID format');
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

    it('should handle zero ID correctly', async () => {
      mockService.getPersonById.mockResolvedValue({
        found: true,
        person: { ...mockPerson, id: 0 },
      });

      const request = createMockRequest();
      const response = await controller.getPersonById(request, '0', 'en');

      expect(response.status).toBe(200);
      expect(mockService.getPersonById).toHaveBeenCalledWith(0, 'en');
    });
  });

  describe('getPersonName', () => {
    const mockPersonName = {
      id: 123,
      name: 'Pablo Picasso (1881-1973)',
    };

    it('should return person name successfully', async () => {
      mockService.getPersonName.mockResolvedValue(mockPersonName);

      const request = createMockRequest();
      const response = await controller.getPersonName(request, '123', 'en');
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toEqual(mockPersonName);
      expect(mockService.getPersonName).toHaveBeenCalledWith(123, 'en');
    });

    it('should return 400 for missing person ID', async () => {
      const request = createMockRequest();
      const response = await controller.getPersonName(request, '', 'en');
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Person ID is required');
    });

    it('should return 400 for invalid person ID format', async () => {
      const request = createMockRequest();
      const response = await controller.getPersonName(request, 'invalid', 'en');
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Invalid person ID format');
    });

    it('should handle service errors (person not found)', async () => {
      const serviceError = new Error('Person with ID 999 does not exist in the database');
      mockService.getPersonName.mockRejectedValue(serviceError);

      const request = createMockRequest();
      const response = await controller.getPersonName(request, '999', 'en');
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Internal server error');
    });

    it('should handle different languages', async () => {
      mockService.getPersonName.mockResolvedValue(mockPersonName);

      const request = createMockRequest('http://localhost:3000/api/de/persons/123/name');
      await controller.getPersonName(request, '123', 'de');

      expect(mockService.getPersonName).toHaveBeenCalledWith(123, 'de');
    });

    it('should handle numeric edge cases', async () => {
      mockService.getPersonName.mockResolvedValue({ id: 0, name: 'Test' });

      const request = createMockRequest();
      await controller.getPersonName(request, '0', 'en');

      expect(mockService.getPersonName).toHaveBeenCalledWith(0, 'en');
    });
  });

  describe('searchPersons', () => {
    const mockSearchResults = [
      {
        id: 123,
        name: 'Pablo Picasso (1881-1973)',
        first: 'Pablo',
        last: 'Picasso',
        birthDate: '1881',
        deathDate: '1973',
        sortName: 'Picasso, Pablo',
      },
      {
        id: 456,
        name: 'Vincent van Gogh (1853-1890)',
        first: 'Vincent',
        last: 'van Gogh',
        birthDate: '1853',
        deathDate: '1890',
        sortName: 'Gogh, Vincent van',
      },
    ];

    it('should return search results successfully', async () => {
      mockService.searchPersons.mockResolvedValue(mockSearchResults);

      const request = createMockRequest(
        'http://localhost:3000/api/en/persons/search?q=picasso&limit=10'
      );
      const response = await controller.searchPersons(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toEqual(mockSearchResults);
      expect(mockService.searchPersons).toHaveBeenCalledWith('picasso', 10);
    });

    it('should use default parameters when not provided', async () => {
      mockService.searchPersons.mockResolvedValue([]);

      const request = createMockRequest('http://localhost:3000/api/en/persons/search');
      await controller.searchPersons(request);

      expect(mockService.searchPersons).toHaveBeenCalledWith('', 20);
    });

    it('should cap limit at 100', async () => {
      mockService.searchPersons.mockResolvedValue([]);

      const request = createMockRequest('http://localhost:3000/api/en/persons/search?limit=500');
      await controller.searchPersons(request);

      expect(mockService.searchPersons).toHaveBeenCalledWith('', 100);
    });

    it('should handle search with empty query', async () => {
      mockService.searchPersons.mockResolvedValue(mockSearchResults);

      const request = createMockRequest('http://localhost:3000/api/en/persons/search?q=');
      await controller.searchPersons(request);

      expect(mockService.searchPersons).toHaveBeenCalledWith('', 20);
    });

    it('should handle service errors', async () => {
      const serviceError = new Error('Search failed');
      mockService.searchPersons.mockRejectedValue(serviceError);

      const request = createMockRequest('http://localhost:3000/api/en/persons/search?q=test');
      const response = await controller.searchPersons(request);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Internal server error');
    });

    it('should handle invalid limit parameter', async () => {
      mockService.searchPersons.mockResolvedValue([]);

      const request = createMockRequest(
        'http://localhost:3000/api/en/persons/search?limit=invalid'
      );
      await controller.searchPersons(request);

      expect(mockService.searchPersons).toHaveBeenCalledWith('', 20); // Falls back to default
    });

    it('should handle special characters in query', async () => {
      mockService.searchPersons.mockResolvedValue([]);

      const request = createMockRequest('http://localhost:3000/api/en/persons/search?q=müller');
      await controller.searchPersons(request);

      expect(mockService.searchPersons).toHaveBeenCalledWith('müller', 20);
    });
  });

  describe('error handling consistency', () => {
    it('should use BaseController error handling for all methods', async () => {
      const error = new Error('Test error');

      // Test getPersonById
      mockService.getPersonById.mockRejectedValue(error);
      let response = await controller.getPersonById(createMockRequest(), '123', 'en');
      expect(response.status).toBeGreaterThanOrEqual(400);

      // Test getPersonName
      mockService.getPersonName.mockRejectedValue(error);
      response = await controller.getPersonName(createMockRequest(), '123', 'en');
      expect(response.status).toBeGreaterThanOrEqual(400);

      // Test searchPersons
      mockService.searchPersons.mockRejectedValue(error);
      response = await controller.searchPersons(
        createMockRequest('http://localhost:3000/api/en/persons/search')
      );
      expect(response.status).toBeGreaterThanOrEqual(400);
    });
  });
});
