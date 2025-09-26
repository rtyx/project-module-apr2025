/**
 * Movements Controller
 *
 * Handles HTTP requests for artistic movement operations.
 * Delegates business logic to MovementsService and manages HTTP concerns.
 */

import { MovementsService } from '@/app/lib/services/movements-service';
import { NextRequest, NextResponse } from 'next/server';
import { BaseController } from './base-controller';

/**
 * Controller for artistic movement endpoints
 */
export class MovementsController extends BaseController {
  constructor(private readonly movementsService: MovementsService) {
    super();
  }

  /**
   * GET /api/[lang]/movements
   * Retrieves all artistic movements with their artwork counts
   */
  async getMovements(request: NextRequest): Promise<NextResponse> {
    try {
      const movements = await this.movementsService.getMovementsWithCounts();

      return this.createSuccessResponse(movements, this.getStandardCacheHeaders());
    } catch (error) {
      return this.handleServiceError(error, 'MovementsController.getMovements');
    }
  }
}
