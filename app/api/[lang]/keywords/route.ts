import { apiLogger } from '@/app/lib/logger';
import { getDb } from '@/ingest/mongodb/config';
import { NextRequest, NextResponse } from 'next/server';

interface KeywordDocument {
  _id?: any;
  name_en: string;
  name_de: string;
  nodeId?: string;
}

export async function GET(_request: NextRequest) {
  try {
    // Get keywords from MongoDB
    const db = await getDb();
    const keywordsCollection = db.collection<KeywordDocument>('keywords');
    const artworksCollection = db.collection('artworks');

    // Get all keywords
    const keywords = await keywordsCollection.find({}).toArray();

    // Get count of artworks for each keyword
    const keywordsWithCounts = await Promise.all(
      keywords.map(async keyword => {
        const count = await artworksCollection.countDocuments({
          ObjContentDescriptionGrp: {
            $elemMatch: {
              'ObjKeyWordVoc.LabelTxt_de': keyword.name_de,
            },
          },
        });

        return {
          id: keyword.nodeId || keyword.name_de,
          name: keyword.name_de || keyword.name_en,
          count: count,
        };
      })
    );

    // Sort by count descending, then by name
    const sortedKeywords = keywordsWithCounts.sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      return a.name.localeCompare(b.name);
    });

    const response = NextResponse.json({ data: sortedKeywords });

    // Add caching headers since keywords rarely change
    response.headers.set(
      'Cache-Control',
      'public, max-age=3600, s-maxage=7200'
    ); // 60 min browser, 2 hours CDN
    response.headers.set('ETag', `keywords-${Date.now()}`);

    return response;
  } catch (error) {
    apiLogger.error({ error }, 'Error fetching keywords from MongoDB');
    return NextResponse.json(
      { error: 'Failed to fetch keywords' },
      { status: 500 }
    );
  }
}
