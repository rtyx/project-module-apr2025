/**
 * Type-safe error handling utilities
 * Provides consistent error handling patterns across the application
 */

import { apiLogger } from '@/app/lib/logger';
import type { ErrorResponse } from '@/app/types/api-responses';

// Custom error types for better error categorization
export class ApiError extends Error {
  public readonly status: number;
  public readonly code?: string;
  public readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    status: number = 500,
    code?: string,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class NetworkError extends Error {
  constructor(message: string = 'Network request failed') {
    super(message);
    this.name = 'NetworkError';
  }
}

export class ValidationError extends Error {
  public readonly field?: string;

  constructor(message: string, field?: string) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

// Type guards for error identification
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function isNetworkError(error: unknown): error is NetworkError {
  return error instanceof NetworkError;
}

export function isValidationError(error: unknown): error is ValidationError {
  return error instanceof ValidationError;
}

// Utility to safely extract error message
export function getErrorMessage(error: unknown): string {
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return 'An unknown error occurred';
}

// Utility to create typed error response
export function createErrorResponse(
  message: string,
  code?: string,
  details?: Record<string, unknown>
): ErrorResponse {
  return {
    error: message,
    code,
    details,
  };
}

// Safe API response parser with proper error handling
export async function safeParseApiResponse<T>(
  response: Response,
  context?: string
): Promise<T> {
  if (!response.ok) {
    let errorMessage = `HTTP ${response.status}: ${response.statusText}`;

    try {
      const errorData = (await response.json()) as ErrorResponse;
      if (errorData.error) {
        errorMessage = errorData.error;
      }
    } catch {
      // Failed to parse error response, use default message
    }

    const error = new ApiError(errorMessage, response.status);

    if (context) {
      apiLogger.error(
        {
          error: errorMessage,
          status: response.status,
          context,
          url: response.url,
        },
        `API request failed: ${context}`
      );
    }

    throw error;
  }

  try {
    return (await response.json()) as T;
  } catch (parseError) {
    const error = new ApiError('Failed to parse API response', 500);

    if (context) {
      apiLogger.error(
        {
          error: getErrorMessage(parseError),
          context,
          url: response.url,
        },
        `Failed to parse API response: ${context}`
      );
    }

    throw error;
  }
}

// Async error boundary wrapper
export async function withErrorHandling<T>(
  operation: () => Promise<T>,
  context?: string,
  fallbackValue?: T
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    const errorMessage = getErrorMessage(error);

    if (context) {
      apiLogger.error(
        {
          error: errorMessage,
          context,
          stack: error instanceof Error ? error.stack : undefined,
        },
        `Operation failed: ${context}`
      );
    }

    if (fallbackValue !== undefined) {
      return fallbackValue;
    }

    throw error;
  }
}

// Rate limiting error
export class RateLimitError extends Error {
  public readonly retryAfter: number;

  constructor(message: string = 'Too many requests', retryAfter: number = 60) {
    super(message);
    this.name = 'RateLimitError';
    this.retryAfter = retryAfter;
  }
}

export function isRateLimitError(error: unknown): error is RateLimitError {
  return error instanceof RateLimitError;
}

// Timeout error
export class TimeoutError extends Error {
  constructor(message: string = 'Request timed out') {
    super(message);
    this.name = 'TimeoutError';
  }
}

export function isTimeoutError(error: unknown): error is TimeoutError {
  return error instanceof TimeoutError;
}

// Generic retry utility with exponential backoff
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxAttempts: number = 3,
  baseDelay: number = 1000,
  context?: string
): Promise<T> {
  let lastError: Error = new Error('No attempts made');

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError =
        error instanceof Error ? error : new Error(getErrorMessage(error));

      if (attempt === maxAttempts) {
        break;
      }

      // Don't retry on certain error types
      if (
        isValidationError(error) ||
        (isApiError(error) && error.status >= 400 && error.status < 500)
      ) {
        break;
      }

      const delay = baseDelay * Math.pow(2, attempt - 1);

      if (context) {
        apiLogger.warn(
          {
            attempt,
            maxAttempts,
            delay,
            error: getErrorMessage(error),
            context,
          },
          `Operation failed, retrying: ${context}`
        );
      }

      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}
