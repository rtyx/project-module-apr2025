/**
 * Keywords Controller
 *
 * Handles HTTP requests for keyword-related operations.
 * Delegates business logic to KeywordsService and manages HTTP concerns.
 */

import { KeywordsService } from '@/app/lib/services/keywords-service';
import { NextRequest, NextResponse } from 'next/server';
import { BaseController } from './base-controller';

/**
 * Controller for keyword endpoints
 */
export class KeywordsController extends BaseController {
  constructor(private readonly keywordsService: KeywordsService) {
    super();
  }

  /**
   * GET /api/[lang]/keywords
   * Retrieves all keywords with their artwork counts
   */
  async getKeywords(request: NextRequest): Promise<NextResponse> {
    try {
      const keywords = await this.keywordsService.getKeywordsWithCounts();

      return this.createSuccessResponse(keywords, this.getStandardCacheHeaders());
    } catch (error) {
      return this.handleServiceError(error, 'KeywordsController.getKeywords');
    }
  }
}
