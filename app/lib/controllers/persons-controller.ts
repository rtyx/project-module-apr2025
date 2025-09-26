/**
 * Persons Controller
 *
 * Handles HTTP requests for person-related endpoints including individual person
 * lookup, name formatting, and search functionality. Provides consistent error
 * handling and response formatting across all person endpoints.
 */

import { PersonsService } from '@/app/lib/services/persons-service';
import { Lang } from '@/rag/types';
import { NextRequest, NextResponse } from 'next/server';
import { BaseController } from './base-controller';

/**
 * Controller for person-related operations
 */
export class PersonsController extends BaseController {
  constructor(private readonly personsService: PersonsService) {
    super();
  }

  /**
   * Get person by ID
   */
  async getPersonById(request: NextRequest, id: string, lang: string): Promise<NextResponse> {
    try {
      // Validate the ID parameter
      if (!id) {
        return this.createErrorResponse('Person ID is required', 400);
      }

      // Parse the ID to number
      const personId = parseInt(id);
      if (isNaN(personId)) {
        return this.createErrorResponse('Invalid person ID format', 400);
      }

      // Use the person's service to fetch person data
      const result = await this.personsService.getPersonById(personId, lang as Lang);

      if (!result.found) {
        return this.createErrorResponse('Person not found', 404, {
          message: `Person with ID ${id} does not exist in the database`,
        });
      }

      return this.success(result.person);
    } catch (error) {
      return this.handleServiceError(error, 'getPersonById', { personId: id });
    }
  }

  /**
   * Get a formatted person name by ID
   */
  async getPersonName(request: NextRequest, id: string, lang: string): Promise<NextResponse> {
    try {
      if (!id) {
        return this.createErrorResponse('Person ID is required', 400);
      }

      const personId = parseInt(id);
      if (isNaN(personId)) {
        return this.createErrorResponse('Invalid person ID format', 400);
      }

      const result = await this.personsService.getPersonName(personId, lang as Lang);

      return this.success(result);
    } catch (error) {
      return this.handleServiceError(error, 'getPersonName', { personId: id });
    }
  }

  /**
   * Search persons for autocomplete
   */
  async searchPersons(request: NextRequest): Promise<NextResponse> {
    try {
      const { searchParams } = new URL(request.url);
      const q = searchParams.get('q') || '';
      const limitParam = searchParams.get('limit') || '20';
      const parsedLimit = parseInt(limitParam);
      const limit = isNaN(parsedLimit) ? 20 : Math.min(parsedLimit, 100);

      const persons = await this.personsService.searchPersons(q, limit);

      return this.success(persons);
    } catch (error) {
      const { searchParams } = new URL(request.url);
      const q = searchParams.get('q') || '';
      const limitParam = searchParams.get('limit') || '20';
      const parsedLimit = parseInt(limitParam);
      const limit = isNaN(parsedLimit) ? 20 : Math.min(parsedLimit, 100);
      return this.handleServiceError(error, 'searchPersons', { query: q, limit });
    }
  }
}
