import { apiLogger } from '@/app/lib/logger';
import { solrClient, transformSolrPerson } from '@/app/lib/solr';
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
    const persons = result.persons.map(transformSolrPerson);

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
    return NextResponse.json({ error: 'Failed to fetch persons' }, { status: 500 });
  }
}
