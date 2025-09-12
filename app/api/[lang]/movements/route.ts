import { apiLogger } from '@/app/lib/logger';
import { getDb } from '@/ingest/mongodb/config';
import { NextRequest, NextResponse } from 'next/server';

interface MovementDocument {
  _id?: any;
  name_en: string;
  name_de: string;
  nodeId?: string;
}

export async function GET(_request: NextRequest) {
  try {
    // Get artistic movements from MongoDB
    const db = await getDb();
    const movementsCollection =
      db.collection<MovementDocument>('artistic_movements');
    const artworksCollection = db.collection('artworks');

    // Get all artistic movements
    const movements = await movementsCollection.find({}).toArray();

    // Get count of artworks for each movement
    const movementsWithCounts = await Promise.all(
      movements.map(async movement => {
        const count = await artworksCollection.countDocuments({
          ObjContentDescriptionGrp: {
            $elemMatch: {
              'ObjArtisticCurrencVoc.LabelTxt_de': movement.name_de,
            },
          },
        });

        return {
          id: movement.nodeId || movement.name_de,
          name: movement.name_de,
          count: count,
        };
      })
    );

    // Sort by count descending, then by name
    const sortedMovements = movementsWithCounts.sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      return a.name.localeCompare(b.name);
    });

    const response = NextResponse.json({ data: sortedMovements });

    // Add caching headers since artistic movements rarely change
    response.headers.set(
      'Cache-Control',
      'public, max-age=3600, s-maxage=7200'
    ); // 60 min browser, 2 hours CDN
    response.headers.set('ETag', `artistic-movements-${Date.now()}`);

    return response;
  } catch (error) {
    apiLogger.error(
      { error },
      'Error fetching artistic movements from MongoDB'
    );
    return NextResponse.json(
      { error: 'Failed to fetch artistic movements' },
      { status: 500 }
    );
  }
}
