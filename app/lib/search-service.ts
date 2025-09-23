import {
  solrClient,
  transformSolrArtwork,
  type SolrSearchParams,
} from '@/app/lib/solr';
import {
  performSemanticSearch,
  type SemanticSearchConfig,
} from '@/app/lib/semantic-search';
import { getSearchStrategy, sanitizeQuery } from '@/app/lib/query-utils';
import { Lang } from '@/rag/types';
import _ from 'lodash';

/**
 * Search parameters for artwork search
 */
export interface ArtworkSearchParams {
  /** Search query string */
  query?: string;
  /** Page number (1-based) */
  page: number;
  /** Number of results per page */
  pageSize: number;
  /** Language for search */
  lang: Lang;
  /** Date range filters */
  dateFrom?: number;
  dateTo?: number;
  /** Image availability filter */
  withImages?: string;
  /** Artist/Person ID filter */
  artistId?: number;
  /** Category filters */
  categories?: string[];
  /** Keyword filters */
  keywords?: string[];
  /** Artistic movement filters */
  artisticMovements?: string[];
  /** Provenance status filters */
  provenanceStatuses?: string[];
}

/**
 * Search result containing artworks and metadata
 */
export interface ArtworkSearchResult {
  /** Array of transformed artworks */
  artworks: any[];
  /** Total number of results */
  total: number;
  /** Search facets */
  facets: any;
  /** Pagination metadata */
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Performs artwork search using either semantic or Solr search based on query complexity
 *
 * @param params - Search parameters
 * @returns Promise<ArtworkSearchResult> - Search results
 *
 * @example
 * ```typescript
 * const results = await searchArtworks({
 *   query: 'impressionist paintings',
 *   page: 1,
 *   pageSize: 12,
 *   lang: 'en'
 * });
 * ```
 */
export async function searchArtworks(
  params: ArtworkSearchParams
): Promise<ArtworkSearchResult> {
  const { query, page, pageSize, lang, ...filters } = params;
  const sanitizedQuery = sanitizeQuery(query || '');
  const strategy = getSearchStrategy(sanitizedQuery);

  if (strategy === 'semantic' && sanitizedQuery) {
    return await performSemanticArtworkSearch(sanitizedQuery, params);
  } else {
    return await performSolrArtworkSearch(params);
  }
}

/**
 * Performs semantic search and retrieves artworks by ID
 */
async function performSemanticArtworkSearch(
  query: string,
  params: ArtworkSearchParams
): Promise<ArtworkSearchResult> {
  const { page, pageSize, lang, ...filters } = params;

  // Perform semantic search to get artwork IDs
  const semanticResult = await performSemanticSearch(query, {
    lang,
    maxResults: 50,
  });

  if (semanticResult.artworkIds.length === 0) {
    return createEmptyResult(page, pageSize);
  }

  // Get artworks by IDs from Solr
  const solrResult = await solrClient.findArtworksByIds(
    semanticResult.artworkIds
  );

  // Apply additional filters
  let filteredArtworks = applyFilters(solrResult.artworks, filters);

  // Apply pagination
  const paginatedArtworks = applyPagination(filteredArtworks, page, pageSize);

  return {
    artworks: paginatedArtworks.map(transformSolrArtwork),
    total: filteredArtworks.length,
    facets: solrResult.facets || {},
    pagination: createPaginationMetadata(
      page,
      pageSize,
      filteredArtworks.length
    ),
  };
}

/**
 * Performs regular Solr search
 */
async function performSolrArtworkSearch(
  params: ArtworkSearchParams
): Promise<ArtworkSearchResult> {
  const { query, page, pageSize, lang, ...filters } = params;

  const solrParams: SolrSearchParams = {
    query: query || undefined,
    pageSize,
    start: (page - 1) * pageSize,
    lang,
    ...filters,
  };

  const result = await solrClient.searchArtworks(solrParams);

  return {
    artworks: result.artworks.map(transformSolrArtwork),
    total: result.total,
    facets: result.facets,
    pagination: createPaginationMetadata(page, pageSize, result.total),
  };
}

/**
 * Applies filters to artwork results
 */
function applyFilters(
  artworks: any[],
  filters: Partial<ArtworkSearchParams>
): any[] {
  let filtered = [...artworks];

  // Apply date filters
  if (filters.dateFrom || filters.dateTo) {
    filtered = filtered.filter(artwork => {
      const artworkYear = artwork.dateSort;
      if (!artworkYear) return true;

      const year = parseInt(artworkYear.toString());
      if (isNaN(year)) return true;

      if (filters.dateFrom && year < filters.dateFrom) return false;
      if (filters.dateTo && year > filters.dateTo) return false;
      return true;
    });
  }

  // Apply image filter
  if (filters.withImages === 'true') {
    filtered = filtered.filter(artwork => artwork.imageUrl);
  }

  // Apply artist filter
  if (filters.artistId) {
    filtered = filtered.filter(
      artwork => artwork.persons && artwork.persons.includes(filters.artistId)
    );
  }

  return filtered;
}

/**
 * Applies pagination to artwork results
 */
function applyPagination(
  artworks: any[],
  page: number,
  pageSize: number
): any[] {
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  return artworks.slice(start, end);
}

/**
 * Creates pagination metadata
 */
function createPaginationMetadata(
  page: number,
  pageSize: number,
  total: number
) {
  return {
    page,
    limit: pageSize,
    total,
    totalPages: Math.ceil(total / pageSize),
  };
}

/**
 * Creates an empty search result
 */
function createEmptyResult(
  page: number,
  pageSize: number
): ArtworkSearchResult {
  return {
    artworks: [],
    total: 0,
    facets: {},
    pagination: createPaginationMetadata(page, pageSize, 0),
  };
}
