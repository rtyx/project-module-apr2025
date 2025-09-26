/**
 * Categories Controller
 *
 * Handles HTTP requests for category-related operations.
 * Delegates business logic to CategoriesService and manages HTTP concerns.
 */

import { CategoriesService } from '@/app/lib/services/categories-service';
import { NextRequest, NextResponse } from 'next/server';
import { BaseController } from './base-controller';

/**
 * Controller for category endpoints
 */
export class CategoriesController extends BaseController {
  constructor(private readonly categoriesService: CategoriesService) {
    super();
  }

  /**
   * GET /api/[lang]/categories
   * Retrieves all categories with their artwork counts
   */
  async getCategories(request: NextRequest): Promise<NextResponse> {
    try {
      const categories = await this.categoriesService.getCategoriesWithCounts();

      return this.createSuccessResponse(categories, this.getStandardCacheHeaders());
    } catch (error) {
      return this.handleServiceError(error, 'CategoriesController.getCategories');
    }
  }
}
