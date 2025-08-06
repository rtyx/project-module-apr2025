import { prisma } from './db';

export async function getMovements() {
  try {
    const movements = await prisma.movement.findMany({
      orderBy: { name: 'asc' },
    });

    return movements;
  } catch (error) {
    console.error('Error fetching movements:', error);
    throw new Error('Failed to fetch movements');
  }
} 