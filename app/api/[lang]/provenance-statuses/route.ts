/**
 * @fileoverview Provenance Statuses API endpoint.
 * Now using service-controller pattern for better separation of concerns.
 */

import { ProvenanceStatusesController } from '@/app/lib/controllers/provenance-statuses-controller';
import { ProvenanceStatusesService } from '@/app/lib/services/provenance-statuses-service';
import { NextRequest } from 'next/server';

// Create service and controller instances
const provenanceStatusesService = new ProvenanceStatusesService();
const provenanceStatusesController = new ProvenanceStatusesController(provenanceStatusesService);

export async function GET(request: NextRequest) {
  return provenanceStatusesController.getProvenanceStatuses(request);
}
