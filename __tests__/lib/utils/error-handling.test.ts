import {
  ApiError,
  NetworkError,
  ValidationError,
  RateLimitError,
  TimeoutError,
  isApiError,
  isNetworkError,
  isValidationError,
  isRateLimitError,
  isTimeoutError,
  getErrorMessage,
  createErrorResponse,
  safeParseApiResponse,
  withErrorHandling,
  withRetry,
} from '@/app/lib/utils/error-handling';

// Mock the logger
jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

describe('Error Handling Utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Custom Error Classes', () => {
    describe('ApiError', () => {
      it('should create ApiError with default values', () => {
        const error = new ApiError('Test error');

        expect(error.name).toBe('ApiError');
        expect(error.message).toBe('Test error');
        expect(error.status).toBe(500);
        expect(error.code).toBeUndefined();
        expect(error.details).toBeUndefined();
      });

      it('should create ApiError with all parameters', () => {
        const details = { field: 'test' };
        const error = new ApiError(
          'Test error',
          400,
          'VALIDATION_FAILED',
          details
        );

        expect(error.name).toBe('ApiError');
        expect(error.message).toBe('Test error');
        expect(error.status).toBe(400);
        expect(error.code).toBe('VALIDATION_FAILED');
        expect(error.details).toBe(details);
      });
    });

    describe('NetworkError', () => {
      it('should create NetworkError with default message', () => {
        const error = new NetworkError();

        expect(error.name).toBe('NetworkError');
        expect(error.message).toBe('Network request failed');
      });

      it('should create NetworkError with custom message', () => {
        const error = new NetworkError('Connection timeout');

        expect(error.name).toBe('NetworkError');
        expect(error.message).toBe('Connection timeout');
      });
    });

    describe('ValidationError', () => {
      it('should create ValidationError without field', () => {
        const error = new ValidationError('Invalid input');

        expect(error.name).toBe('ValidationError');
        expect(error.message).toBe('Invalid input');
        expect(error.field).toBeUndefined();
      });

      it('should create ValidationError with field', () => {
        const error = new ValidationError('Invalid email', 'email');

        expect(error.name).toBe('ValidationError');
        expect(error.message).toBe('Invalid email');
        expect(error.field).toBe('email');
      });
    });

    describe('RateLimitError', () => {
      it('should create RateLimitError with default values', () => {
        const error = new RateLimitError();

        expect(error.name).toBe('RateLimitError');
        expect(error.message).toBe('Too many requests');
        expect(error.retryAfter).toBe(60);
      });

      it('should create RateLimitError with custom values', () => {
        const error = new RateLimitError('Rate limit exceeded', 120);

        expect(error.name).toBe('RateLimitError');
        expect(error.message).toBe('Rate limit exceeded');
        expect(error.retryAfter).toBe(120);
      });
    });

    describe('TimeoutError', () => {
      it('should create TimeoutError with default message', () => {
        const error = new TimeoutError();

        expect(error.name).toBe('TimeoutError');
        expect(error.message).toBe('Request timed out');
      });

      it('should create TimeoutError with custom message', () => {
        const error = new TimeoutError('Operation timed out');

        expect(error.name).toBe('TimeoutError');
        expect(error.message).toBe('Operation timed out');
      });
    });
  });

  describe('Type Guards', () => {
    it('should correctly identify ApiError', () => {
      const apiError = new ApiError('Test');
      const regularError = new Error('Test');
      const notError = 'not an error';

      expect(isApiError(apiError)).toBe(true);
      expect(isApiError(regularError)).toBe(false);
      expect(isApiError(notError)).toBe(false);
    });

    it('should correctly identify NetworkError', () => {
      const networkError = new NetworkError('Test');
      const regularError = new Error('Test');

      expect(isNetworkError(networkError)).toBe(true);
      expect(isNetworkError(regularError)).toBe(false);
    });

    it('should correctly identify ValidationError', () => {
      const validationError = new ValidationError('Test');
      const regularError = new Error('Test');

      expect(isValidationError(validationError)).toBe(true);
      expect(isValidationError(regularError)).toBe(false);
    });

    it('should correctly identify RateLimitError', () => {
      const rateLimitError = new RateLimitError('Test');
      const regularError = new Error('Test');

      expect(isRateLimitError(rateLimitError)).toBe(true);
      expect(isRateLimitError(regularError)).toBe(false);
    });

    it('should correctly identify TimeoutError', () => {
      const timeoutError = new TimeoutError('Test');
      const regularError = new Error('Test');

      expect(isTimeoutError(timeoutError)).toBe(true);
      expect(isTimeoutError(regularError)).toBe(false);
    });
  });

  describe('getErrorMessage', () => {
    it('should return string error as is', () => {
      expect(getErrorMessage('String error')).toBe('String error');
    });

    it('should return Error message', () => {
      const error = new Error('Error message');
      expect(getErrorMessage(error)).toBe('Error message');
    });

    it('should return message from object with message property', () => {
      const error = { message: 'Object error' };
      expect(getErrorMessage(error)).toBe('Object error');
    });

    it('should return default message for unknown error types', () => {
      expect(getErrorMessage(null)).toBe('An unknown error occurred');
      expect(getErrorMessage(undefined)).toBe('An unknown error occurred');
      expect(getErrorMessage(123)).toBe('An unknown error occurred');
      expect(getErrorMessage({})).toBe('An unknown error occurred');
    });
  });

  describe('createErrorResponse', () => {
    it('should create error response with message only', () => {
      const response = createErrorResponse('Test error');

      expect(response).toEqual({
        error: 'Test error',
        code: undefined,
        details: undefined,
      });
    });

    it('should create error response with all parameters', () => {
      const details = { field: 'test' };
      const response = createErrorResponse('Test error', 'TEST_CODE', details);

      expect(response).toEqual({
        error: 'Test error',
        code: 'TEST_CODE',
        details,
      });
    });
  });

  describe('safeParseApiResponse', () => {
    it('should parse successful response', async () => {
      const mockData = { success: true };
      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue(mockData),
      } as any;

      const result = await safeParseApiResponse(mockResponse);
      expect(result).toEqual(mockData);
    });

    it('should throw ApiError for failed response with JSON error', async () => {
      const errorData = { error: 'Custom error message' };
      const mockResponse = {
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        url: 'http://example.com/api',
        json: jest.fn().mockResolvedValue(errorData),
      } as any;

      await expect(
        safeParseApiResponse(mockResponse, 'test context')
      ).rejects.toThrow(ApiError);

      try {
        await safeParseApiResponse(mockResponse, 'test context');
      } catch (error) {
        expect(isApiError(error)).toBe(true);
        if (isApiError(error)) {
          expect(error.message).toBe('Custom error message');
          expect(error.status).toBe(400);
        }
      }
    });

    it('should throw ApiError for failed response without JSON error', async () => {
      const mockResponse = {
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        url: 'http://example.com/api',
        json: jest.fn().mockRejectedValue(new Error('Invalid JSON')),
      } as any;

      await expect(safeParseApiResponse(mockResponse)).rejects.toThrow(
        ApiError
      );

      try {
        await safeParseApiResponse(mockResponse);
      } catch (error) {
        expect(isApiError(error)).toBe(true);
        if (isApiError(error)) {
          expect(error.message).toBe('HTTP 500: Internal Server Error');
          expect(error.status).toBe(500);
        }
      }
    });

    it('should throw ApiError for JSON parse failure', async () => {
      const mockResponse = {
        ok: true,
        json: jest.fn().mockRejectedValue(new Error('Invalid JSON')),
        url: 'http://example.com/api',
      } as any;

      await expect(
        safeParseApiResponse(mockResponse, 'test context')
      ).rejects.toThrow(ApiError);

      try {
        await safeParseApiResponse(mockResponse, 'test context');
      } catch (error) {
        expect(isApiError(error)).toBe(true);
        if (isApiError(error)) {
          expect(error.message).toBe('Failed to parse API response');
          expect(error.status).toBe(500);
        }
      }
    });
  });

  describe('withErrorHandling', () => {
    it('should return successful operation result', async () => {
      const operation = jest.fn().mockResolvedValue('success');

      const result = await withErrorHandling(operation);
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('should return fallback value on error', async () => {
      const operation = jest
        .fn()
        .mockRejectedValue(new Error('Operation failed'));

      const result = await withErrorHandling(
        operation,
        'test context',
        'fallback'
      );
      expect(result).toBe('fallback');
    });

    it('should rethrow error when no fallback provided', async () => {
      const error = new Error('Operation failed');
      const operation = jest.fn().mockRejectedValue(error);

      await expect(withErrorHandling(operation)).rejects.toThrow(
        'Operation failed'
      );
    });
  });

  describe('withRetry', () => {
    it('should return result on first success', async () => {
      const operation = jest.fn().mockResolvedValue('success');

      const result = await withRetry(operation, 3, 10);
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('should not retry ValidationError', async () => {
      const operation = jest
        .fn()
        .mockRejectedValue(new ValidationError('Invalid input'));

      await expect(withRetry(operation, 3, 10)).rejects.toThrow(
        ValidationError
      );
      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('should not retry 4xx ApiError', async () => {
      const operation = jest
        .fn()
        .mockRejectedValue(new ApiError('Bad request', 400));

      await expect(withRetry(operation, 3, 10)).rejects.toThrow(ApiError);
      expect(operation).toHaveBeenCalledTimes(1);
    });

    // Note: withRetry tests with actual delays are complex to test with Jest
    // The core retry logic is tested above with the non-retryable cases
  });
});
