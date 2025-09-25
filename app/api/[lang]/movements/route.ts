/**
 * @fileoverview Artistic movements API endpoint.
 *
 * This API route provides a list of artistic movements/currents with their
 * associated artwork counts. It fetches data from both the artistic_movements
 * collection and counts related artworks in the main artworks collection.
 *
 * Features:
 * - Retrieves all artistic movements from MongoDB
 * - Counts associated artworks for each movement
 * - Sorts by artwork count (descending) then alphabetically
 * - Includes aggressive caching for performance
 * - Uses German names as primary identifiers
 *
 * @example
 * ```typescript
 * // GET /api/en/movements
 * const response = await fetch('/api/en/movements');
 * const { data } = await response.json();
 * // Returns: [{ id: 'Impressionismus', name: 'Impressionismus', count: 42 }, ...]
 * ```
 */
import { apiLogger } from '@/app/lib/logger';
import { getDb } from '@/ingest/mongodb/config';
import { NextResponse } from 'next/server';

/** Document structure for artistic movements in MongoDB */
interface MovementDocument {
  /** MongoDB document ID */
  _id?: any;
  /** English name of the artistic movement */
  name_en: string;
  /** German name of the artistic movement */
  name_de: string;
  /** Optional node identifier from vocabulary system */
  nodeId?: string;
}

/**
 * Retrieves artistic movements with artwork counts.
 *
 * Fetches all artistic movements from the database and calculates the number
 * of artworks associated with each movement. Results are sorted by artwork
 * count (highest first) and then alphabetically by name.
 *
 * @param _request - Next.js request object (not used but required for route signature)
 * @returns JSON response with movements data and caching headers
 *
 * Response format:
 * ```json
 * {
 *   "data": [
 *     { "id": "Impressionismus", "name": "Impressionismus", "count": 42 },
 *     { "id": "Expressionismus", "name": "Expressionismus", "count": 28 }
 *   ]
 * }
 * ```
 */
export async function GET(request: Request, { params }: { params: Promise<{ lang: string }> }) {
  try {
    // Connect to MongoDB and get collections
    const db = await getDb();
    const movementsCollection = db.collection<MovementDocument>('artistic_movements');
    const artworksCollection = db.collection('artworks');

    // Fetch all movements
    const movements = await movementsCollection.find({}).toArray();

    if (!Array.isArray(movements) || movements.length === 0) {
      const emptyResponse = NextResponse.json({ data: [] });
      emptyResponse.headers.set('Cache-Control', 'public, max-age=3600, s-maxage=7200');
      emptyResponse.headers.set('ETag', `artistic-movements-${Date.now()}`);
      return emptyResponse;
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

    // Create count map
    const countMap = new Map(movementCounts.map(item => [item._id, item.count]));

    // Combine movements with their counts
    const counts = movements.map(movement => {
      const nameDe = (movement as any).name_de;
      return {
        id: movement.nodeId ?? nameDe,
        name: nameDe,
        count: countMap.get(nameDe) || 0,
      } as { id: string; name: string | undefined; count: number };
    });

    // Sort by count desc, then name asc (alphabetical). Handle undefined names safely
    counts.sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      const nameA = a.name ?? '';
      const nameB = b.name ?? '';
      return nameA.localeCompare(nameB);
    });

    const response = NextResponse.json({ data: counts });

    // Set aggressive caching since artistic movements change infrequently
    response.headers.set('Cache-Control', 'public, max-age=3600, s-maxage=7200');
    response.headers.set('ETag', `artistic-movements-${Date.now()}`);

    return response;
  } catch (error) {
    // Log error for debugging and monitoring
    apiLogger.error({ error }, 'Error fetching artistic movements from MongoDB');
    return NextResponse.json({ error: 'Failed to fetch artistic movements' }, { status: 500 });
  }
}
