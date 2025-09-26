/**
 * @fileoverview Categories API endpoint.
 * Now using service-controller pattern for better separation of concerns.
 */

import { CategoriesController } from '@/app/lib/controllers/categories-controller';
import { CategoriesService } from '@/app/lib/services/categories-service';
import { NextRequest } from 'next/server';

// Create service and controller instances
const categoriesService = new CategoriesService();
const categoriesController = new CategoriesController(categoriesService);

export async function GET(request: NextRequest) {
  return categoriesController.getCategories(request);
}
