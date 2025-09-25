import { apiLogger } from '@/app/lib/logger';
import { getDb } from '@/ingest/mongodb/config';
import { NextResponse } from 'next/server';

interface KeywordDocument {
  _id?: string;
  name_en: string;
  name_de: string;
  nodeId?: string;
}

export async function GET() {
  try {
    // Get keywords from MongoDB
    const db = await getDb();
    const keywordsCollection = db.collection<KeywordDocument>('keywords');
    const artworksCollection = db.collection('artworks');

    // Get all keywords
    const keywords = await keywordsCollection.find({}).toArray();

    // Get counts for all keywords in a single aggregation query
    const keywordCounts = await artworksCollection
      .aggregate([
        {
          $unwind: '$ObjContentDescriptionGrp',
        },
        {
          $match: {
            'ObjContentDescriptionGrp.ObjKeyWordVoc.LabelTxt_de': {
              $in: keywords.map(k => k.name_de).filter(Boolean),
            },
          },
        },
        {
          $group: {
            _id: '$ObjContentDescriptionGrp.ObjKeyWordVoc.LabelTxt_de',
            count: { $sum: 1 },
          },
        },
      ])
      .toArray();

    // Create count map
    const countMap = new Map(keywordCounts.map(item => [item._id, item.count]));

    // Combine keywords with their counts
    const keywordsWithCounts = keywords.map(keyword => ({
      id: keyword.nodeId || keyword.name_de,
      name: keyword.name_de || keyword.name_en,
      count: countMap.get(keyword.name_de) || 0,
    }));

    // Sort by count descending, then by name
    const sortedKeywords = keywordsWithCounts.sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      return a.name.localeCompare(b.name);
    });

    const response = NextResponse.json({ data: sortedKeywords });

    // Add caching headers since keywords rarely change
    response.headers.set('Cache-Control', 'public, max-age=3600, s-maxage=7200'); // 60 min browser, 2 hours CDN
    response.headers.set('ETag', `keywords-${Date.now()}`);

    return response;
  } catch (error) {
    apiLogger.error({ error }, 'Error fetching keywords from MongoDB');
    return NextResponse.json({ error: 'Failed to fetch keywords' }, { status: 500 });
  }
}
