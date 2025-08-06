import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function getKeywords() {
  try {
    const keywords = await prisma.keyword.findMany({
      orderBy: { name: 'asc' },
    });

    return keywords;
  } catch (error) {
    console.error('Error fetching keywords:', error);
    throw new Error('Failed to fetch keywords');
  }
} 