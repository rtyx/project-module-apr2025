import { prisma } from './db';
import { cache } from './cache';

export async function getKeywords() {
  try {
    // Check cache first
    const cacheKey = 'keywords';
    const cachedData = cache.get(cacheKey);
    if (cachedData) {
      return cachedData;
    }

    // Fetch from database
    const keywords = await prisma.keyword.findMany({
      orderBy: { name: 'asc' },
    });

    // Cache for 60 minutes since keywords rarely change (doubled from 30 minutes)
    cache.set(cacheKey, keywords, 60 * 60 * 1000);

    return keywords;
  } catch (error) {
    console.error('Error fetching keywords:', error);
    throw new Error('Failed to fetch keywords');
  }
} 