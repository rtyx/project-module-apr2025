/**
 * Base Controller
 *
 * Abstract base class for all API controllers providing common functionality
 * like error handling, response formatting, and caching headers.
 */

import { apiLogger } from '@/app/lib/logger';
import { NextResponse } from 'next/server';

export interface ApiResponse<T> {
  data: T;
  error?: never;
}

export interface ApiErrorResponse {
  data?: never;
  error: string;
  message?: string;
  code?: string;
}

export type ApiResult<T> = ApiResponse<T> | ApiErrorResponse;

/**
 * Base controller class with common functionality
 */
export abstract class BaseController {
  /**
   * Creates a successful JSON response with optional caching headers
   */
  protected createSuccessResponse<T>(
    data: T,
    options?: {
      cacheControl?: string;
      etag?: string;
    }
  ): NextResponse {
    const response = NextResponse.json({ data } as ApiResponse<T>);

    if (options?.cacheControl) {
      response.headers.set('Cache-Control', options.cacheControl);
    }

    if (options?.etag) {
      response.headers.set('ETag', options.etag);
    }

    return response;
  }

  /**
   * Creates an error response with appropriate HTTP status
   */
  protected createErrorResponse(
    error: string,
    status: number = 500,
    options?: {
      message?: string;
      code?: string;
    }
  ): NextResponse {
    const errorResponse: ApiErrorResponse = {
      success: false,
      error,
      ...(options?.message && { message: options.message }),
      ...(options?.code && { code: options.code }),
    };

    return NextResponse.json(errorResponse, { status });
  }

  /**
   * Convenience method for successful responses
   */
  protected success<T = any>(
    data: T,
    options?: {
      cacheControl?: string;
      etag?: string;
    }
  ): NextResponse {
    return this.createSuccessResponse(data, options);
  }

  /**
   * Convenience method for bad request responses (400)
   */
  protected badRequest(message: string, code?: string): NextResponse {
    return this.createErrorResponse('Bad Request', 400, { message, code });
  }

  /**
   * Convenience method for not found responses (404)
   */
  protected notFound(error: string = 'Not Found', message?: string): NextResponse {
    return this.createErrorResponse(error, 404, { message });
  }

  /**
   * Convenience method for internal server error responses (500)
   */
  protected internalServerError(
    message: string = 'Internal Server Error',
    code?: string
  ): NextResponse {
    return this.createErrorResponse('Internal Server Error', 500, { message, code });
  }

  /**
   * Handles service errors and converts them to appropriate HTTP responses
   */
  protected async handleServiceError(
    error: unknown,
    operation: string,
    context?: Record<string, any>
  ): Promise<NextResponse> {
    // Log the error with context
    apiLogger.error(
      {
        error,
        operation,
        ...(context && { context }),
      },
      `Error in ${operation}`
    );

    // Handle known error types
    if (error instanceof Error) {
      if (error.message.includes('not found')) {
        return this.createErrorResponse('Resource not found', 404, { code: 'NOT_FOUND' });
      }

      if (error.message.includes('connection')) {
        return this.createErrorResponse('Database connection error', 503, {
          message: 'Unable to connect to database. Please try again later.',
          code: 'DB_CONNECTION_ERROR',
        });
      }

      if (error.message.includes('timeout')) {
        return this.createErrorResponse('Database timeout', 408, {
          message: 'Database query timed out. Please try again.',
          code: 'DB_TIMEOUT',
        });
      }
    }

    // Generic server error for unknown errors
    return this.createErrorResponse('Internal server error', 500, {
      message: 'An unexpected error occurred. Please try again later.',
      code: 'INTERNAL_ERROR',
    });
  }

  /**
   * Standard cache headers for relatively static data
   */
  protected getStandardCacheHeaders(): {
    cacheControl: string;
    etag: string;
  } {
    return {
      cacheControl: 'public, max-age=3600, s-maxage=7200', // 1 hour browser, 2 hours CDN
      etag: `resource-${Date.now()}`,
    };
  }
}
