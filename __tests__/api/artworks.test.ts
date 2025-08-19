import { NextRequest } from 'next/server';
import { GET } from '../../app/api/artworks/[id]/route';
import artworkFixture from '../fixtures/zetcom-artwork-4161.json';
import error404Fixture from '../fixtures/zetcom-error-404.json';
import error403Fixture from '../fixtures/zetcom-error-403.json';

// Mock the Zetcom client
jest.mock('../../app/lib/zetcom/client', () => ({
  zetcomClient: {
    getArtworkByIdAsJSON: jest.fn(),
  },
}));

const mockZetcomClient = require('../../app/lib/zetcom/client').zetcomClient;

describe('/api/artworks/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET', () => {
    it('should return artwork data for valid ID', async () => {
      // Use fixture data instead of mocked data
      mockZetcomClient.getArtworkByIdAsJSON.mockResolvedValue(artworkFixture);

      // Create a mock request
      const request = new NextRequest(
        'http://localhost:3000/api/artworks/4161'
      );

      // Mock params
      const params = Promise.resolve({ id: '4161' });

      // Call the API
      const response = await GET(request, { params });
      const responseData = await response.json();

      // Verify the response
      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toEqual(artworkFixture);

      // Verify the Zetcom client was called correctly
      expect(mockZetcomClient.getArtworkByIdAsJSON).toHaveBeenCalledWith(
        '4161'
      );
      expect(mockZetcomClient.getArtworkByIdAsJSON).toHaveBeenCalledTimes(1);
    });

    it('should handle missing ID parameter', async () => {
      // Create a mock request
      const request = new NextRequest('http://localhost:3000/api/artworks/');

      // Mock params with empty id
      const params = Promise.resolve({ id: '' });

      // Call the API
      const response = await GET(request, { params });
      const responseData = await response.json();

      // Verify the response
      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Artwork ID is required');
    });

    it('should handle Zetcom API 404 errors', async () => {
      // Mock the Zetcom client to throw a 404 error
      const error = new Error('Failed to get artwork 999999: 404 Not Found');
      mockZetcomClient.getArtworkByIdAsJSON.mockRejectedValue(error);

      // Create a mock request
      const request = new NextRequest(
        'http://localhost:3000/api/artworks/999999'
      );

      // Mock params
      const params = Promise.resolve({ id: '999999' });

      // Call the API
      const response = await GET(request, { params });
      const responseData = await response.json();

      // Verify the response matches the fixture
      expect(response.status).toBe(404);
      expect(responseData).toEqual({
        ...error404Fixture,
        message: `Artwork with ID 999999 does not exist in Zetcom`,
      });
    });

    it('should handle Zetcom API 403 errors', async () => {
      // Mock the Zetcom client to throw a 403 error
      const error = new Error('Failed to get artwork 4161: 403 Forbidden');
      mockZetcomClient.getArtworkByIdAsJSON.mockRejectedValue(error);

      // Create a mock request
      const request = new NextRequest(
        'http://localhost:3000/api/artworks/4161'
      );

      // Mock params
      const params = Promise.resolve({ id: '4161' });

      // Call the API
      const response = await GET(request, { params });
      const responseData = await response.json();

      // Verify the response matches the fixture
      expect(response.status).toBe(403);
      expect(responseData).toEqual(error403Fixture);
    });

    it('should handle generic errors', async () => {
      // Mock the Zetcom client to throw a generic error
      const error = new Error('Network error');
      mockZetcomClient.getArtworkByIdAsJSON.mockRejectedValue(error);

      // Create a mock request
      const request = new NextRequest(
        'http://localhost:3000/api/artworks/4161'
      );

      // Mock params
      const params = Promise.resolve({ id: '4161' });

      // Call the API
      const response = await GET(request, { params });
      const responseData = await response.json();

      // Verify the response
      expect(response.status).toBe(500);
      expect(responseData.success).toBe(false);
      expect(responseData.error).toBe('Internal server error');
      expect(responseData.message).toBe('Failed to fetch artwork data');
    });

    it('should preserve imgSize query parameter', async () => {
      // Use fixture data instead of mocked data
      mockZetcomClient.getArtworkByIdAsJSON.mockResolvedValue(artworkFixture);

      // Create a mock request with imgSize parameter
      const request = new NextRequest(
        'http://localhost:3000/api/artworks/4161?imgSize=large'
      );

      // Mock params
      const params = Promise.resolve({ id: '4161' });

      // Call the API
      const response = await GET(request, { params });
      const responseData = await response.json();

      // Verify the response
      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toEqual(artworkFixture);

      // Verify the Zetcom client was called correctly
      expect(mockZetcomClient.getArtworkByIdAsJSON).toHaveBeenCalledWith(
        '4161'
      );
    });
  });
});
