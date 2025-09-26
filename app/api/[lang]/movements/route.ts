/**
 * @fileoverview Artistic movements API endpoint.
 * Now using service-controller pattern for better separation of concerns.
 */

import { MovementsController } from '@/app/lib/controllers/movements-controller';
import { MovementsService } from '@/app/lib/services/movements-service';
import { NextRequest } from 'next/server';

// Create service and controller instances
const movementsService = new MovementsService();
const movementsController = new MovementsController(movementsService);

export async function GET(request: NextRequest) {
  return movementsController.getMovements(request);
}
