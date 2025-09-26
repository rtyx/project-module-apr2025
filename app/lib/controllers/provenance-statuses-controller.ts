/**
 * Provenance Statuses Controller
 *
 * Handles HTTP requests for provenance status-related operations.
 * Delegates business logic to ProvenanceStatusesService and manages HTTP concerns.
 */

import { ProvenanceStatusesService } from '@/app/lib/services/provenance-statuses-service';
import { NextRequest, NextResponse } from 'next/server';
import { BaseController } from './base-controller';

/**
 * Controller for provenance status endpoints
 */
export class ProvenanceStatusesController extends BaseController {
  constructor(private readonly provenanceStatusesService: ProvenanceStatusesService) {
    super();
  }

  /**
   * GET /api/[lang]/provenance-statuses
   * Retrieves all provenance statuses with their artwork counts
   */
  async getProvenanceStatuses(request: NextRequest): Promise<NextResponse> {
    try {
      const provenanceStatuses =
        await this.provenanceStatusesService.getProvenanceStatusesWithCounts();

      return this.createSuccessResponse(provenanceStatuses, this.getStandardCacheHeaders());
    } catch (error) {
      return this.handleServiceError(error, 'ProvenanceStatusesController.getProvenanceStatuses');
    }
  }
}
