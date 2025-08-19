import { NextRequest, NextResponse } from 'next/server';
import { solrClient } from '@/app/lib/solr';

export async function GET(request: NextRequest) {
  try {
    // Get artistic movements from Solr facets
    const result = await solrClient.searchArtworks({
      pageSize: 1, // We only need facets, not actual artworks
      start: 0,
    });

    // Transform Solr facets to match the expected format
    const artisticMovements = result.facets.artisticMovements.map(facet => ({
      id: facet.value,
      name: facet.value,
      count: facet.count,
    }));

    const response = NextResponse.json({ data: artisticMovements });

    // Add caching headers since artistic movements rarely change
    response.headers.set(
      'Cache-Control',
      'public, max-age=3600, s-maxage=7200'
    ); // 60 min browser, 2 hours CDN
    response.headers.set('ETag', `artistic-movements-${Date.now()}`);

    return response;
  } catch (error) {
    console.error('Error fetching artistic movements from Solr:', error);
    return NextResponse.json(
      { error: 'Failed to fetch artistic movements' },
      { status: 500 }
    );
  }
}
