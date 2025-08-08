import { prisma } from './db';
import { cache } from './cache';

export async function getCategories() {
  try {
    // Check cache first
    const cacheKey = 'categories';
    const cachedData = cache.get(cacheKey);
    if (cachedData) {
      return cachedData;
    }

    // Fetch from database
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    });

    // Cache for 60 minutes since categories rarely change (doubled from 30 minutes)
    cache.set(cacheKey, categories, 60 * 60 * 1000);

    return categories;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw new Error('Failed to fetch categories');
  }
} 