import { apiLogger } from '@/app/lib/logger';
import { solrClient } from '@/app/lib/solr';

export async function GET(request: Request, { params }: { params: Promise<{ lang: string }> }) {
  try {
    const { lang } = await params;

    // Get provenance statuses from Solr facets
    const result = await solrClient.searchArtworks({
      query: '*:*',
      pageSize: 0, // We only want facets, not actual results
    });

    // Extract provenance categories from facets
    const provenanceStatuses = result.facets.provenanceCategories.map(facet => ({
      name: facet.value,
      count: facet.count,
    }));

    return Response.json({
      success: true,
      data: provenanceStatuses,
    });
  } catch (error) {
    apiLogger.error({ error }, 'Error fetching provenance statuses');
    return Response.json({ error: 'Failed to fetch provenance statuses' }, { status: 500 });
  }
}
