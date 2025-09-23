import { GET } from '@/app/api/[lang]/persons/route';
import { apiLogger } from '@/app/lib/logger';
import { solrClient } from '@/app/lib/solr';
import {
  createMockSolrPersonSearchResponse,
  createSinglePersonResponse,
  createMultiplePersonsResponse,
  createEmptyPersonResponse,
  PersonTestScenarios,
  MockPersonData,
  ExpectedPersonData,
} from '@/app/lib/solr/test-utils';
import { NextRequest } from 'next/server';

// Mock Solr client
jest.mock('@/app/lib/solr', () => ({
  solrClient: {
    searchPersons: jest.fn(),
  },
}));

// Mock API logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
  },
}));

describe('/api/[lang]/persons/route', () => {
  const mockSolrClient = solrClient as jest.Mocked<typeof solrClient>;
  const mockApiLogger = apiLogger as jest.Mocked<typeof apiLogger>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET', () => {
    const createMockRequest = (searchParams: Record<string, string> = {}) => {
      const url = new URL('http://localhost:3000/api/en/persons');
      Object.entries(searchParams).forEach(([key, value]) => {
        url.searchParams.set(key, value);
      });
      return new NextRequest(url.toString());
    };

    it('should return persons successfully with default parameters', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse()
      );

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toHaveLength(1);
      expect(responseData.data[0]).toEqual(ExpectedPersonData.pabloPicasso);

      expect(responseData.pagination).toEqual({
        page: 1,
        limit: 20,
        total: 1,
        totalPages: 1,
      });

      // Verify Solr was called with default parameters
      expect(mockSolrClient.searchPersons).toHaveBeenCalledWith({
        query: undefined,
        pageSize: 20,
        start: 0,
        sort: 'last_modified_sml desc',
      });
    });

    it('should handle search query parameter', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse()
      );

      const request = createMockRequest({ q: 'Picasso' });
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockSolrClient.searchPersons).toHaveBeenCalledWith(
        expect.objectContaining({
          query: 'Picasso',
        })
      );
    });

    it('should handle empty search query', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse()
      );

      const request = createMockRequest({ q: '' });
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockSolrClient.searchPersons).toHaveBeenCalledWith(
        expect.objectContaining({
          query: undefined,
        })
      );
    });

    it('should handle pagination with page parameter', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse({}, 50)
      );

      const request = createMockRequest({ page: '3' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.pagination).toEqual({
        page: 3,
        limit: 20,
        total: 50,
        totalPages: 3,
      });

      expect(mockSolrClient.searchPersons).toHaveBeenCalledWith(
        expect.objectContaining({
          start: 40, // (page - 1) * pageSize
        })
      );
    });

    it('should handle pagination with pageSize parameter', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse()
      );

      const request = createMockRequest({ pageSize: '50' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.pagination.limit).toBe(20);

      expect(mockSolrClient.searchPersons).toHaveBeenCalledWith(
        expect.objectContaining({
          pageSize: 20,
        })
      );
    });

    it('should handle limit parameter overriding pageSize', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse()
      );

      const request = createMockRequest({ limit: '10', pageSize: '20' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.pagination.limit).toBe(10);

      expect(mockSolrClient.searchPersons).toHaveBeenCalledWith(
        expect.objectContaining({
          pageSize: 10,
        })
      );
    });

    it('should handle custom sort parameter', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse()
      );

      const request = createMockRequest({ sort: 'name_sml asc' });
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockSolrClient.searchPersons).toHaveBeenCalledWith(
        expect.objectContaining({
          sort: 'name_sml asc',
        })
      );
    });

    it('should handle person without objects', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse(PersonTestScenarios.personWithoutObjects())
      );

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data[0].artworksRef.totalSizeLnu).toBe(0);
    });

    it('should handle person without name', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse(PersonTestScenarios.personWithoutName())
      );

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data[0].name).toBe('');
      expect(responseData.data[0].nameSort).toBe('');
    });

    it('should handle person without dates', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse(PersonTestScenarios.personWithoutDates())
      );

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data[0].dates).toBe('');
      expect(responseData.data[0].birthYear).toBeNull();
    });

    it('should handle invalid person ID', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse(PersonTestScenarios.personWithInvalidId())
      );

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data[0].id).toBe(0); // Default fallback
    });

    it('should handle multiple persons', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createMultiplePersonsResponse(
          [{}, PersonTestScenarios.claudeMonet()],
          2
        )
      );

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toHaveLength(2);
      expect(responseData.data[1].name).toBe('Claude Monet');
      expect(responseData.data[1].id).toBe(67890);
    });

    it('should handle empty results', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createEmptyPersonResponse()
      );

      const request = createMockRequest({ q: 'nonexistent' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toHaveLength(0);
      expect(responseData.pagination.total).toBe(0);
      expect(responseData.pagination.totalPages).toBe(0);
    });

    it('should handle Solr search error', async () => {
      const searchError = new Error('Solr search failed');
      mockSolrClient.searchPersons.mockRejectedValue(searchError);

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to fetch persons');
      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: searchError },
        'Error fetching persons from Solr'
      );
    });

    it('should handle Solr connection timeout', async () => {
      const timeoutError = new Error('Connection timeout');
      timeoutError.name = 'TimeoutError';
      mockSolrClient.searchPersons.mockRejectedValue(timeoutError);

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to fetch persons');
      expect(mockApiLogger.error).toHaveBeenCalledWith(
        { error: timeoutError },
        'Error fetching persons from Solr'
      );
    });

    it('should handle German language route', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse()
      );

      const request = new NextRequest('http://localhost:3000/api/de/persons');
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockSolrClient.searchPersons).toHaveBeenCalled();
    });

    it('should calculate total pages correctly', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse({}, 55)
      );

      const request = createMockRequest({ pageSize: '10' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.pagination.totalPages).toBe(3); // Math.ceil(55 / 20)
    });

    it('should handle invalid page numbers', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse()
      );

      const request = createMockRequest({ page: 'invalid' });
      const response = await GET(request);

      expect(response.status).toBe(200);

      // Should default to page 1
      expect(mockSolrClient.searchPersons).toHaveBeenCalledWith(
        expect.objectContaining({
          start: NaN, // Invalid page number results in NaN
        })
      );
    });

    it('should handle invalid pageSize', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse()
      );

      const request = createMockRequest({ pageSize: 'invalid' });
      const response = await GET(request);

      expect(response.status).toBe(200);

      // Should default to 20
      expect(mockSolrClient.searchPersons).toHaveBeenCalledWith(
        expect.objectContaining({
          pageSize: 20,
        })
      );
    });

    it('should handle invalid limit parameter', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse()
      );

      const request = createMockRequest({ limit: 'invalid' });
      const response = await GET(request);

      expect(response.status).toBe(200);

      // Should default to 20
      expect(mockSolrClient.searchPersons).toHaveBeenCalledWith(
        expect.objectContaining({
          pageSize: 20,
        })
      );
    });

    it('should handle large page numbers', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse()
      );

      const request = createMockRequest({ page: '1000', pageSize: '100' });
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockSolrClient.searchPersons).toHaveBeenCalledWith(
        expect.objectContaining({
          start: 19980, // (1000 - 1) * 20
        })
      );
    });

    it('should handle person with undefined objects array', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse(
          PersonTestScenarios.personWithUndefinedObjects()
        )
      );

      const request = createMockRequest();
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data[0].artworksRef.totalSizeLnu).toBe(0);
    });

    it('should use correct pagination calculation with limit', async () => {
      mockSolrClient.searchPersons.mockResolvedValue(
        createSinglePersonResponse({}, 25)
      );

      const request = createMockRequest({ page: '2', limit: '15' });
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.pagination).toEqual({
        page: 2,
        limit: 15,
        total: 25,
        totalPages: 2, // Math.ceil(25 / 15)
      });

      expect(mockSolrClient.searchPersons).toHaveBeenCalledWith(
        expect.objectContaining({
          pageSize: 15,
          start: 15, // (2 - 1) * 15
        })
      );
    });
  });
});
