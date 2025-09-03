import { apiLogger } from '@/app/lib/logger';
import { solrClient } from '@/app/lib/solr';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = parseInt(searchParams.get('pageSize') || '12');
  const q = searchParams.get('q');
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const withImages = searchParams.get('withImages');
  const person = searchParams.get('person');

  // Parse person parameter as integer - it should always be an ID
  const artistId = person ? parseInt(person) : undefined;
  const _imgSize = searchParams.get('imgSize');
  const categories: string[] = searchParams.get('categories')?.split(',') || [];
  const keywords: string[] = searchParams.get('keywords')?.split(',') || [];
  const artisticMovements: string[] =
    searchParams.get('artisticMovements')?.split(',') || [];
  const provenanceStatuses: string[] =
    searchParams.get('provenanceStatuses')?.split(',') || [];

  try {
    // Build Solr search parameters
    const solrParams = {
      query: q || undefined,
      pageSize,
      start: (page - 1) * pageSize,
      dateFrom: from ? parseInt(from) : undefined,
      dateTo: to ? parseInt(to) : undefined,
      withImages: withImages || undefined,
      artistId,
      categories: categories.length > 0 ? categories : undefined,
      keywords: keywords.length > 0 ? keywords : undefined,
      artisticMovements:
        artisticMovements.length > 0 ? artisticMovements : undefined,
      provenanceStatuses:
        provenanceStatuses.length > 0 ? provenanceStatuses : undefined,
    };

    // Search artworks using Solr
    const result = await solrClient.searchArtworks(solrParams);

    // Transform Solr artworks to match our existing Artwork interface
    const artworks = result.artworks.map((solrArtwork: any) => ({
      id: parseInt(solrArtwork.oid) || 0,
      title: solrArtwork.title,
      titleDate: solrArtwork.titleDate,
      titleFurther: solrArtwork.titleFurther,
      date: solrArtwork.date,
      dateSort: solrArtwork.dateSort,
      briefDescription: solrArtwork.briefDescription,
      materialTechnique: solrArtwork.materialTechnique,
      dimensions: solrArtwork.dimensions,
      duration: solrArtwork.duration,
      creditline: solrArtwork.creditline,
      inventoryKey: solrArtwork.inventoryKey,
      objectNumber: solrArtwork.objectNumber,
      acquisitionYear: solrArtwork.acquisitionYear,
      personSort: solrArtwork.personSort,
      personList: solrArtwork.personList,
      multiplePersons: solrArtwork.multiplePersons,
      categoryId: null, // Will be mapped from category string if needed
      systematicId: null, // Will be mapped from systematic string if needed
      lastModified: solrArtwork.lastModified,
      provenanceLiterature: null,
      aboutProvenance: null,
      multimediaReference: null,
      briefDescriptionSource: null,
      provenanceWithoutDate: null,
      provenanceText: solrArtwork.provenance?.join('; ') || null,
      inscription: null,
      currentLocation: solrArtwork.location?.join(', ') || null,
      persons: solrArtwork.persons,
      personsDisplay: solrArtwork.personNames?.join(', ') || null,
      keywords: solrArtwork.keywords,
      movements: solrArtwork.artisticMovements,
      place: null,
      technique: solrArtwork.materialTechnique,
      credit: solrArtwork.creditline,
      imageUrl: solrArtwork.imageUrl,
      // Additional Solr-specific fields
      thumbnailUrl: solrArtwork.thumbnailUrl,
      extraLargeImageUrl: solrArtwork.extraLargeImageUrl,
      score: solrArtwork.score,
      encodedId: solrArtwork.encodedId,
      onView: solrArtwork.onView,
      recentAcquisition: solrArtwork.recentAcquisition,
      literature: solrArtwork.literature,
      source: solrArtwork.source,
      onViewTest: solrArtwork.onViewTest,
      groupRefs: solrArtwork.groupRefs,
      personDates: solrArtwork.personDates,
      oid: solrArtwork.oid,
      systematic: solrArtwork.systematic,
      category: solrArtwork.category,
    }));

    return Response.json({
      artworks,
      total: result.total,
      facets: result.facets,
      pagination: {
        page,
        limit: pageSize,
        total: result.total,
        totalPages: Math.ceil(result.total / pageSize),
      },
    });
  } catch (error) {
    apiLogger.error({ error }, 'Error searching artworks');
    return Response.json(
      { error: 'Failed to search artworks' },
      { status: 500 }
    );
  }
}
