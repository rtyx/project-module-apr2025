import { apiLogger } from '@/app/lib/logger';
import { solrClient } from '@/app/lib/solr';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');
    const q = searchParams.get('q') || '';
    const limit = parseInt(searchParams.get('limit') || '20');
    const sort = searchParams.get('sort') || 'last_modified_sml desc';

    // Build Solr search parameters for persons
    const solrParams = {
      query: q || undefined,
      pageSize: limit || pageSize,
      start: (page - 1) * (limit || pageSize),
      sort: sort,
    };

    // Search persons using Solr
    const result = await solrClient.searchPersons(solrParams);

    // Transform Solr persons to match our existing Person interface
    const persons = result.artworks.map((solrArtist: any) => ({
      id: parseInt(solrArtist.oid) || 0,
      name: solrArtist.name || '',
      dates: solrArtist.date || '',
      birthYear: solrArtist.birthYear || null,
      nameSort: solrArtist.name || '',
      artworksRef: {
        module: 'Object',
        totalSizeLnu: (solrArtist.objects || []).length,
        items: [],
      },
      externalUrls: [],
      personsRef: {
        module: 'Person',
        totalSizeLnu: 0,
        items: [],
      },
    }));

    return NextResponse.json({
      data: persons,
      pagination: {
        page,
        limit: limit || pageSize,
        total: result.total,
        totalPages: Math.ceil(result.total / (limit || pageSize)),
      },
    });
  } catch (error) {
    apiLogger.error({ error }, 'Error fetching persons from Solr');
    return NextResponse.json(
      { error: 'Failed to fetch persons' },
      { status: 500 }
    );
  }
}
