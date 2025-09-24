import { apiLogger } from '@/app/lib/logger';
import type {
  RawSolrDocument,
  RawSolrResponse,
  SolrArtwork,
  SolrPerson,
  SolrPersonSearchResponse,
  SolrSearchParams,
  SolrSearchResponse,
} from './types';

/**
 * Solr Client for Kunsthaus Zürich Collection
 *
 * Provides a high-level interface to the Kunsthaus Zürich Solr search engine.
 * Handles artwork and person searches with faceting, filtering, and pagination.
 * Based on the public Solr endpoint at collection.kunsthaus.ch.
 *
 * Key features:
 * - Artwork search with rich filtering (categories, keywords, dates, etc.)
 * - Person/artist search with biographical data
 * - Faceted search results for dynamic filtering UIs
 * - Automatic query parameter handling and URL encoding
 * - Error handling and logging integration
 *
 * @class SolrClient
 * @example
 * ```typescript
 * const client = new SolrClient();
 * const results = await client.searchArtworks({
 *   query: 'impressionist paintings',
 *   pageSize: 20,
 *   categories: ['Painting'],
 *   dateFrom: 1860,
 *   dateTo: 1920
 * });
 * ```
 */
export class SolrClient {
  private readonly baseUrl: string;

  constructor() {
    this.baseUrl = 'https://collection.kunsthaus.ch/solr/published/select';
  }

  /**
   * Search artworks using Solr with comprehensive filtering
   *
   * Performs a full-text search against the artwork collection with support for
   * faceted filtering, date ranges, and complex query parameters. Results include
   * artwork metadata, thumbnails, and facet counts for building dynamic UIs.
   *
   * @param params - Search parameters and filters
   * @returns Promise<SolrSearchResponse> - Search results with artworks and facets
   *
   * @example
   * ```typescript
   * const results = await client.searchArtworks({
   *   query: 'van gogh sunflowers',
   *   pageSize: 12,
   *   categories: ['Painting'],
   *   withImages: 'true',
   *   sort: 'date_n desc'
   * });
   * ```
   */
  async searchArtworks(params: SolrSearchParams): Promise<SolrSearchResponse> {
    const searchParams = new URLSearchParams();

    this.addBaseSearchParams(searchParams, params);
    this.addFacetingParams(searchParams);
    this.addCustomFilters(searchParams, params);
    this.addDateRangeFilter(searchParams, params);
    this.addSpecificFilters(searchParams, params);

    const url = `${this.baseUrl}?${searchParams.toString()}`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Solr search failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return this.parseSolrResponse(data as RawSolrResponse);
    } catch (error) {
      apiLogger.error({ error }, 'Error searching Solr');
      throw new Error(
        `Failed to search Solr: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Add base search parameters to the search parameters
   *
   * @param searchParams - The URL search parameters
   * @param params - The search parameters
   */
  private addBaseSearchParams(searchParams: URLSearchParams, params: SolrSearchParams): void {
    searchParams.set('q', params.query || '*:*');
    searchParams.set('fq', 'type:Object');
    searchParams.set('rows', params.pageSize?.toString() || '18');
    searchParams.set('start', params.start?.toString() || '0');
    searchParams.set('sort', params.sort || 'last_modified_sml desc');
    searchParams.set('fl', '*,score');
  }

  /**
   * Add faceting parameters to the search parameters
   *
   * @param searchParams - The URL search parameters
   */
  private addFacetingParams(searchParams: URLSearchParams): void {
    searchParams.set('facet', 'true');
    searchParams.append('facet.field', 'category_en_s');
    searchParams.append('facet.field', 'key_word_de_ss');
    searchParams.append('facet.field', 'art_currenc_de_ss');
    searchParams.append('facet.field', 'category_provenance_de_s');
    searchParams.set('facet.sort', 'index');
    searchParams.set('facet.mincount', '0');
    searchParams.set('facet.limit', '50');
  }

  /**
   * Add custom filters to the search parameters
   *
   * @param searchParams - The URL search parameters
   * @param params - The search parameters
   */
  private addCustomFilters(searchParams: URLSearchParams, params: SolrSearchParams): void {
    if (params.filters) {
      Object.entries(params.filters).forEach(([key, value]) => {
        if (value && Array.isArray(value) && value.length > 0) {
          const quotedValues = value.map(v => `"${v}"`).join(' OR ');
          searchParams.append('fq', `${key}:(${quotedValues})`);
        }
      });
    }
  }

  /**
   * Add date range filter to the search parameters
   *
   * @param searchParams - The URL search parameters
   * @param params - The search parameters
   */
  private addDateRangeFilter(searchParams: URLSearchParams, params: SolrSearchParams): void {
    if (!params.dateFrom && !params.dateTo) return;

    let dateFilter = '';
    if (params.dateFrom && params.dateTo) {
      dateFilter = `date_n:[${params.dateFrom} TO ${params.dateTo}]`;
    } else if (params.dateFrom) {
      dateFilter = `date_n:[${params.dateFrom} TO *]`;
    } else if (params.dateTo) {
      dateFilter = `date_n:[* TO ${params.dateTo}]`;
    }

    if (dateFilter) {
      searchParams.append('fq', dateFilter);
    }
  }

  /**
   * Add specific filters to the search parameters
   *
   * @param searchParams - The URL search parameters
   * @param params - The search parameters
   */
  private addSpecificFilters(searchParams: URLSearchParams, params: SolrSearchParams): void {
    if (params.artistId) {
      searchParams.append('fq', `person_ns:${params.artistId}`);
    }

    if (params.categories?.length) {
      const categoryFilter = params.categories.map(cat => `"${cat}"`).join(' OR ');
      searchParams.append('fq', `category_en_s:(${categoryFilter})`);
    }

    if (params.keywords?.length) {
      const keywordFilter = params.keywords.map(keyword => `"${keyword}"`).join(' OR ');
      searchParams.append('fq', `key_word_de_ss:(${keywordFilter})`);
    }

    if (params.artisticMovements?.length) {
      const movementFilter = params.artisticMovements.map(movement => `"${movement}"`).join(' OR ');
      searchParams.append('fq', `art_currenc_de_ss:(${movementFilter})`);
    }

    if (params.provenanceStatuses?.length) {
      const provenanceFilter = params.provenanceStatuses.map(status => `"${status}"`).join(' OR ');
      searchParams.append('fq', `category_provenance_de_s:(${provenanceFilter})`);
    }

    if (params.withImages === 'true') {
      searchParams.append('fq', 'img_s:*');
    }
  }

  /**
   * Search persons/artists using Solr
   *
   * Performs full-text search against the person collection, including biographical
   * data, birth/death years, and associated artworks. Returns facets for birth/death
   * years to enable temporal filtering in UIs.
   *
   * @param params - Search parameters (query, pagination, etc.)
   * @returns Promise<SolrPersonSearchResponse> - Search results with person data and facets
   */
  async searchPersons(params: SolrSearchParams): Promise<SolrPersonSearchResponse> {
    const searchParams = new URLSearchParams();

    // Base search parameters for persons
    searchParams.set('q', params.query || '*:*');
    searchParams.set('fq', 'type:Person'); // Search for Person type instead of Object
    searchParams.set('rows', params.pageSize?.toString() || '18');
    searchParams.set('start', params.start?.toString() || '0');
    searchParams.set('sort', params.sort || 'last_modified_sml desc');

    // Faceting for persons
    searchParams.set('facet', 'true');
    searchParams.append('facet.field', 'birth_year_n');
    searchParams.append('facet.field', 'death_year_n');
    searchParams.set('facet.sort', 'index');
    searchParams.set('facet.mincount', '0');
    searchParams.set('facet.limit', '-1');

    // Output format
    searchParams.set('fl', '*,score');
    searchParams.set('json.nl', 'arrarr');

    // Add search query if provided
    if (params.query && params.query !== '*:*') {
      searchParams.set('df', 'search_de_fts'); // Use German full-text search
    }

    const url = `${this.baseUrl}?${searchParams.toString()}`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Solr person search failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return this.parseSolrArtistResponse(data as RawSolrResponse);
    } catch (error) {
      apiLogger.error({ error }, 'Error searching persons in Solr');
      throw new Error(
        `Failed to search persons in Solr: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Find artworks by their IDs using Solr
   *
   * Queries the Solr index for specific artwork IDs using the oid field.
   * This is useful for fetching multiple artworks by their numeric IDs.
   *
   * @param ids - Array of artwork IDs to find
   * @returns Promise<SolrSearchResponse> - Search results with artworks
   *
   * @example
   * ```typescript
   * const results = await client.findArtworksByIds([1162, 2019, 2163]);
   * ```
   */
  async findArtworksByIds(ids: number[]): Promise<SolrSearchResponse> {
    if (ids.length === 0) {
      return {
        artworks: [],
        total: 0,
        start: 0,
        pageSize: 0,
        facets: {
          artisticMovements: [],
          categories: [],
          provenanceCategories: [],
          keywords: [],
          locations: [],
          systematics: [],
          birthYears: [],
          deathYears: [],
        },
      };
    }

    const searchParams = new URLSearchParams();

    // Base search parameters
    searchParams.set('q', '*:*');
    searchParams.set('fq', 'type:Object');
    searchParams.append('fq', `oid:(${ids.join(' OR ')})`);
    searchParams.set('rows', ids.length.toString());
    searchParams.set('fl', '*,score');
    searchParams.set('wt', 'json');

    const url = `${this.baseUrl}?${searchParams.toString()}`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Solr find by IDs failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return this.parseSolrResponse(data as RawSolrResponse);
    } catch (error) {
      apiLogger.error({ error, ids }, 'Error finding artworks by IDs in Solr');
      throw new Error(
        `Failed to find artworks by IDs in Solr: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get base URL for debugging
   */
  getBaseUrl(): string {
    return this.baseUrl;
  }

  /**
   * Parse Solr response into standardized format
   *
   * Transforms raw Solr response data into our application's standard format,
   * mapping field names, processing facets, and constructing proper URLs.
   *
   * @param solrData - Raw response from Solr API
   * @returns SolrSearchResponse - Normalized response with artworks and facets
   * @private
   */
  private parseSolrResponse(solrData: RawSolrResponse): SolrSearchResponse {
    const response = solrData.response;
    const facets = solrData.facet_counts?.facet_fields || {};

    const artworks: SolrArtwork[] = response.docs.map((doc: RawSolrDocument) => ({
      id: doc.id,
      oid: doc.oid,
      title: doc.title_s || null,
      titleDate: doc.title_date_en_s || null,
      titleFurther: doc.title_further_en_s || null,
      date: doc.date_en_s || null,
      dateSort: doc.date_n || null,
      briefDescription: null, // brief_description_en_s not available in RawSolrDocument
      materialTechnique: doc.material_tech_en_s || null,
      dimensions: null, // dimensions_en_s not available in RawSolrDocument
      duration: null, // duration_en_s not available in RawSolrDocument
      creditline: doc.creditline_en_s || null,
      inventoryKey: doc.number_s || null, // Map number_s to inventoryKey for backward compatibility
      objectNumber: doc.number_s || null,
      acquisitionYear: doc.acquisition_year_s || null,
      personSort: doc.person_masonry_en_s || null,
      personList: doc.person_list_en_s || null,
      multiplePersons: doc.person_ns ? doc.person_ns.length > 1 : null,
      category: doc.category_en_s || null,
      systematic: doc.systematics_en_s || null,
      artisticMovements: doc.art_currenc_en_ss || [],
      keywords: doc.key_word_de_ss || [],
      location: doc.location_en_ss || [],
      provenance: doc.provenance_ss || [],
      literature: doc.literature_s || null,
      source: doc.source_ss || [],
      onView: doc.on_view_s_en_s || null,
      recentAcquisition: doc.recent_acquisition_s === 'true' || null,
      thumbnailUrl: doc.thumb_s ? `https://collection.kunsthaus.ch/${doc.thumb_s}` : null,
      imageUrl: doc.img_s ? `https://collection.kunsthaus.ch/${doc.img_s}` : null,
      extraLargeImageUrl: doc.img_s?.includes('extra-large')
        ? `https://collection.kunsthaus.ch/${doc.img_s}`
        : null,
      lastModified: doc.modified ? new Date(doc.modified) : null,
      score: doc.score || null,
      persons: doc.person_ns || [],
      personNames: doc.person_name_en_ss || [],
      personDates: doc.person_date_en_ss || [],
      encodedId: doc.encoded_id_s || null,
      groupRefs: doc.group_ref_ns || [],
      onViewTest: doc.on_view_test_s || null,
    }));

    return {
      artworks,
      total: response.numFound,
      start: response.start,
      pageSize: response.docs.length,
      facets: {
        artisticMovements: this.parseFacetArray(facets.art_currenc_de_ss),
        categories: this.parseFacetArray(facets.category_de_s),
        provenanceCategories: this.parseFacetArray(facets.category_provenance_de_s),
        keywords: this.parseFacetArray(facets.key_word_de_ss),
        locations: this.parseFacetArray(facets.location_de_ss),
        systematics: this.parseFacetArray(facets.systematics_de_s),
        birthYears: [],
        deathYears: [],
      },
    };
  }

  /**
   * Parse Solr person response into our standard format
   */
  private parseSolrArtistResponse(solrData: RawSolrResponse): SolrPersonSearchResponse {
    const response = solrData.response;
    const _facets = solrData.facet_counts?.facet_fields || {};

    const persons: SolrPerson[] = response.docs.map((doc: RawSolrDocument) => ({
      id: doc.id,
      oid: doc.oid,
      name: doc.title_s || null, // Using title_s as name fallback
      nameDe: doc.title_s || null,
      nameEn: doc.title_s || null,
      date: doc.date_en_s || doc.date_de_s || null,
      birthYear: null, // birth_year_n not available in RawSolrDocument
      deathYear: null, // death_year_n not available in RawSolrDocument
      objects: [], // objects_ns not available in RawSolrDocument
      modified: doc.modified ? new Date(doc.modified) : null,
      score: doc.score || null,
      lang: doc.lang || [],
    }));

    return {
      persons,
      total: response.numFound,
      start: response.start,
      pageSize: response.docs.length,
      facets: {
        birthYears: [], // birth_year_n not available in RawSolrDocument
        deathYears: [], // death_year_n not available in RawSolrDocument
      },
    };
  }

  /**
   * Parse Solr facet array format into structured data
   *
   * Solr returns facets as flat arrays: [value1, count1, value2, count2, ...]
   * This method converts them to objects with value/count properties.
   *
   * @param facetArray - Raw facet array from Solr
   * @returns Array of facet objects with value and count properties
   * @private
   */
  private parseFacetArray(
    facetArray: (string | number)[] | undefined
  ): Array<{ value: string; count: number }> {
    if (!Array.isArray(facetArray)) return [];

    const result: Array<{ value: string; count: number }> = [];
    for (let i = 0; i < facetArray.length; i += 2) {
      if (facetArray[i] && facetArray[i + 1] !== undefined) {
        result.push({
          value: String(facetArray[i]),
          count: Number(facetArray[i + 1]),
        });
      }
    }
    return result;
  }
}

// Export a singleton instance
export const solrClient = new SolrClient();
