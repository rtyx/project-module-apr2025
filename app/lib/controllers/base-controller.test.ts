import { BaseController } from './base-controller';

// Mock the logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
  },
}));

// Create a concrete implementation for testing
class TestController extends BaseController {
  public testCreateSuccessResponse<T>(data: T) {
    return this.createSuccessResponse(data);
  }

  public testCreateErrorResponse(error: string, status: number = 500) {
    return this.createErrorResponse(error, status);
  }

  public async testHandleServiceError(error: unknown, operation: string) {
    return this.handleServiceError(error, operation);
  }
}

describe('BaseController', () => {
  let controller: TestController;

  beforeEach(() => {
    controller = new TestController();
  });

  describe('createSuccessResponse', () => {
    it('should create a successful response with data', async () => {
      const testData = { id: 1, name: 'Test' };
      const response = controller.testCreateSuccessResponse(testData);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData).toEqual({ data: testData });
    });
  });

  describe('createErrorResponse', () => {
    it('should create an error response', async () => {
      const response = controller.testCreateErrorResponse('Test error', 500);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData).toEqual({ error: 'Test error' });
    });
  });

  describe('handleServiceError', () => {
    it('should handle "not found" errors with 404', async () => {
      const error = new Error('User not found');
      const response = await controller.testHandleServiceError(error, 'getUser');
      const responseData = await response.json();

      expect(response.status).toBe(404);
      expect(responseData.error).toBe('Resource not found');
    });

    it('should handle unknown errors with 500', async () => {
      const error = new Error('Unknown error');
      const response = await controller.testHandleServiceError(error, 'getData');
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Internal server error');
    });
  });
});
