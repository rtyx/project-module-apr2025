import { apiLogger } from '@/app/lib/logger';
import { solrClient } from '@/app/lib/solr';

export async function GET(request: Request) {
  try {
    // Get provenance statuses from Solr facets
    const result = await solrClient.searchArtworks({
      query: '*:*',
      pageSize: 0, // We only want facets, not actual results
    });

    // Extract provenance categories from facets
    const provenanceCategories = result.facets.provenanceCategories;

    // Check if provenance categories exist (but allow empty arrays)
    if (!provenanceCategories) {
      throw new Error('No provenance categories found in Solr response');
    }

    const provenanceStatuses = provenanceCategories.map(facet => ({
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
