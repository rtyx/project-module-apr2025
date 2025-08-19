import { NextRequest, NextResponse } from 'next/server';
import { solrClient } from '@/app/lib/solr';

export async function GET(request: NextRequest) {
  try {
    // Get keywords from Solr facets
    const result = await solrClient.searchArtworks({
      pageSize: 1, // We only need facets, not actual artworks
      start: 0,
    });

    // Transform Solr facets to match the expected format
    const keywords = result.facets.keywords.map(facet => ({
      id: facet.value,
      name: facet.value,
      count: facet.count,
    }));

    const response = NextResponse.json({ data: keywords });

    // Add caching headers since keywords rarely change
    response.headers.set(
      'Cache-Control',
      'public, max-age=3600, s-maxage=7200'
    ); // 60 min browser, 2 hours CDN
    response.headers.set('ETag', `keywords-${Date.now()}`);

    return response;
  } catch (error) {
    console.error('Error fetching keywords from Solr:', error);
    return NextResponse.json(
      { error: 'Failed to fetch keywords' },
      { status: 500 }
    );
  }
}
