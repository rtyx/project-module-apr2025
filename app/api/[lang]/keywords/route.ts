import { KeywordsController } from '@/app/lib/controllers/keywords-controller';
import { KeywordsService } from '@/app/lib/services/keywords-service';
import { NextRequest } from 'next/server';

// Create service and controller instances
const keywordsService = new KeywordsService();
const keywordsController = new KeywordsController(keywordsService);

export async function GET(request: NextRequest) {
  return keywordsController.getKeywords(request);
}
