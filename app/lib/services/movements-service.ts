/**
 * Artistic Movements Service
 *
 * Business logic for handling artistic movement operations including
 * retrieval and artwork count calculations. Provides efficient data
 * access with optimized aggregation queries.
 */

// Cache key utilities
import { apiLogger } from '@/app/lib/logger';
import { getDb } from '@/ingest/mongodb/config';
import { unstable_cache } from 'next/cache';

export interface MovementWithCount {
  id: string;
  name: string | undefined;
  count: number;
}

interface MovementDocument {
  _id?: any;
  name_en: string;
  name_de: string;
  nodeId?: string;
}

/**
 * Service class for artistic movement operations
 */
export class MovementsService {
  private readonly movementsCollectionName = 'artistic_movements';
  private readonly artworksCollectionName = 'artworks';

  /**
   * Retrieves all artistic movements with their associated artwork counts
   * Uses an efficient aggregation pipeline to avoid N+1 queries
   * Results are cached for improved performance using Next.js unstable_cache
   *
   * @returns Promise<MovementWithCount[]> Movements sorted by count (desc) then name (asc)
   */
  async getMovementsWithCounts(): Promise<MovementWithCount[]> {
    // Create a cached function for movements
    const getCachedMovements = unstable_cache(
      () => this.fetchMovementsFromDatabase(),
      ['movements'],
      {
        tags: ['movements'],
        revalidate: 3600, // 1 hour
      }
    );

    return getCachedMovements();
  }

  /**
   * Internal method to fetch movements from a database
   */
  private async fetchMovementsFromDatabase(): Promise<MovementWithCount[]> {
    try {
      const db = await getDb();
      const movementsCollection = db.collection<MovementDocument>(this.movementsCollectionName);
      const artworksCollection = db.collection(this.artworksCollectionName);

      // Fetch all movements
      const movements = await movementsCollection.find({}).toArray();

      if (!Array.isArray(movements) || movements.length === 0) {
        return [];
      }

      // Get counts for all movements in a single aggregation query
      const movementCounts = await artworksCollection
        .aggregate([
          {
            $unwind: '$ObjContentDescriptionGrp',
          },
          {
            $match: {
              'ObjContentDescriptionGrp.ObjArtisticCurrencVoc.LabelTxt_de': {
                $in: movements.map(m => (m as any).name_de).filter(Boolean),
              },
            },
          },
          {
            $group: {
              _id: '$ObjContentDescriptionGrp.ObjArtisticCurrencVoc.LabelTxt_de',
              count: { $sum: 1 },
            },
          },
        ])
        .toArray();

      // Create a count map for efficient lookup
      const countMap = new Map(movementCounts.map(item => [item._id, item.count]));

      // Combine movements with their counts
      const movementsWithCounts = movements.map(movement => {
        const nameDe = (movement as any).name_de;
        return {
          id: movement.nodeId ?? nameDe,
          name: nameDe,
          count: countMap.get(nameDe) || 0,
        } as MovementWithCount;
      });

      // Sort by count desc, then name asc (alphabetical). Handle undefined names safely
      movementsWithCounts.sort((a, b) => {
        if (b.count !== a.count) return b.count - a.count;
        const nameA = a.name ?? '';
        const nameB = b.name ?? '';
        return nameA.localeCompare(nameB);
      });

      return movementsWithCounts;
    } catch (error) {
      apiLogger.error({ error }, 'Error in MovementsService.getMovementsWithCounts');
      throw new Error('Failed to fetch movements with counts');
    }
  }
}
