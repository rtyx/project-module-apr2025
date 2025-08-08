import { prisma } from './db';
import { cache } from './cache';

export async function getMovements() {
  try {
    // Check cache first
    const cacheKey = 'movements';
    const cachedData = cache.get(cacheKey);
    if (cachedData) {
      return cachedData;
    }

    // Fetch from database
    const movements = await prisma.movement.findMany({
      orderBy: { name: 'asc' },
    });

    // Cache for 60 minutes since movements rarely change (doubled from 30 minutes)
    cache.set(cacheKey, movements, 60 * 60 * 1000);

    return movements;
  } catch (error) {
    console.error('Error fetching movements:', error);
    throw new Error('Failed to fetch movements');
  }
} 