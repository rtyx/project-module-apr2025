import { apiLogger } from '@/app/lib/logger';
import { solrClient } from '@/app/lib/solr';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(_request: NextRequest) {
  try {
    // Get categories from Solr facets
    const result = await solrClient.searchArtworks({
      pageSize: 1, // We only need facets, not actual artworks
      start: 0,
    });

    // Transform Solr facets to match the expected format
    const categories = result.facets.categories.map(facet => ({
      id: facet.value,
      name: facet.value,
      count: facet.count,
    }));

    const response = NextResponse.json({ data: categories });

    // Add caching headers since categories rarely change
    response.headers.set(
      'Cache-Control',
      'public, max-age=3600, s-maxage=7200'
    ); // 60 min browser, 2 hours CDN
    response.headers.set('ETag', `categories-${Date.now()}`);

    return response;
  } catch (error) {
    apiLogger.error({ error }, 'Error fetching categories from Solr');
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}
