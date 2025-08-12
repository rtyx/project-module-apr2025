import { createAwsOpenSearchClient } from './aws';

// Create AWS OpenSearch client lazily
let client: any = null;

function getClient() {
  if (!client) {
    client = createAwsOpenSearchClient();
  }
  return client;
}

// Index names
export const INDICES = {
  ARTWORKS: 'artworks', // Keep the same index name for backward compatibility
  ARTISTS: 'artists',   // Keep the same index name for backward compatibility
} as const;

// Search objects (artworks) using AWS OpenSearch - updated for new schema
export async function searchArtworks(params: {
  search?: string;
  page?: number;
  pageSize?: number;
  from?: string;
  to?: string;
  withImages?: boolean;
  artist?: number; // Always an integer ID
  categories?: string[];
  keywords?: string[];
}) {
  const {
    search = '',
    page = 1,
    pageSize = 12,
    from,
    to,
    withImages,
    artist,
    categories = [],
    keywords = []
  } = params;

  const skip = (page - 1) * pageSize;
  const size = pageSize;

  // Build search query
  const must: any[] = [];
  const filter: any[] = [];

  // Text search with improved matching strategy
  if (search) {
    const searchTerms = search.trim().split(/\s+/);
    const isMultiWordSearch = searchTerms.length > 1;
    
    if (isMultiWordSearch) {
      // For multi-word searches (likely artist names), use very strict matching
      must.push({
        bool: {
          should: [
            // Exact phrase match (highest priority)
            {
              multi_match: {
                query: search,
                fields: [
                  'personsDisplay^20', // Very high boost for exact artist matches
                  'title^5',
                  'titleTxt^5',
                  'titleDateEn^5',
                  'titleDateDe^5'
                ],
                type: 'phrase',
                boost: 10
              }
            },
            // Phrase prefix for partial matches
            {
              multi_match: {
                query: search,
                fields: [
                  'personsDisplay^10',
                  'title^3',
                  'titleTxt^3',
                  'titleDateEn^3',
                  'titleDateDe^3'
                ],
                type: 'phrase_prefix',
                boost: 5
              }
            }
          ],
          minimum_should_match: 1
        }
      });
    } else {
      // For single word searches, use broader but still controlled matching
      must.push({
        bool: {
          should: [
            // Exact match
            {
              multi_match: {
                query: search,
                fields: [
                  'personsDisplay^8',
                  'title^5',
                  'titleTxt^5',
                  'titleDateEn^5',
                  'titleDateDe^5',
                  'technique^2',
                  'materialTechniqueEn^2',
                  'materialTechniqueDe^2',
                  'credit^2',
                  'creditlineEn^2',
                  'creditlineDe^2',
                  'searchText'
                ],
                type: 'phrase',
                boost: 5
              }
            },
            // Prefix match
            {
              multi_match: {
                query: search,
                fields: [
                  'personsDisplay^6',
                  'title^4',
                  'titleTxt^4',
                  'titleDateEn^4',
                  'titleDateDe^4',
                  'technique^2',
                  'materialTechniqueEn^2',
                  'materialTechniqueDe^2',
                  'credit^2',
                  'creditlineEn^2',
                  'creditlineDe^2',
                  'searchText'
                ],
                type: 'phrase_prefix',
                boost: 3
              }
            },
            // Fuzzy match for typos
            {
              multi_match: {
                query: search,
                fields: [
                  'personsDisplay^3',
                  'title^2',
                  'titleTxt^2',
                  'titleDateEn^2',
                  'titleDateDe^2',
                  'technique^1',
                  'materialTechniqueEn^1',
                  'materialTechniqueDe^1',
                  'credit^1',
                  'creditlineEn^1',
                  'creditlineDe^1',
                  'searchText^1'
                ],
                type: 'best_fields',
                fuzziness: 'AUTO',
                boost: 1
              }
            }
          ],
          minimum_should_match: 1
        }
      });

      // Add wildcard only for single words longer than 4 characters
      if (search.length >= 4) {
        must[must.length - 1].bool.should.push({
          bool: {
            should: [
              { wildcard: { 'personsDisplay': { value: `*${search.toLowerCase()}*`, boost: 1 } } },
              { wildcard: { 'title': { value: `*${search.toLowerCase()}*`, boost: 1 } } },
              { wildcard: { 'titleTxt': { value: `*${search.toLowerCase()}*`, boost: 1 } } }
            ]
          }
        });
      }
    }
  }

  // Date range filter - updated for new schema
  if (from || to) {
    const range: any = {};
    if (from) range.gte = from;
    if (to) range.lte = to;
    filter.push({ range: { dateSort: range } }); // Use dateSort instead of dateFrom
  }

  // Image filter - use hasImageInS3 field for accurate image availability
  if (withImages) {
    filter.push({
      term: { hasImageInS3: true }
    });
  }

  // Artist filter - artist parameter is always an integer ID
  if (artist) {
    // Filter by persons array using the artist ID
    filter.push({
      term: { persons: artist }
    });
  }

  // Categories filter - updated for new schema
  if (categories.length > 0) {
    filter.push({ terms: { categoryId: categories.map(cat => parseInt(cat)) } });
  }

  // Keywords filter - updated for new schema
  if (keywords.length > 0) {
    filter.push({ terms: { keywords: keywords } });
  }

  // Check if we're exceeding the max_result_window (50,000)
  // This limit can be configured via the configure-opensearch-limits script
  const maxResultWindow = 50000;
  if (skip + size > maxResultWindow) {
    console.warn(`Pagination exceeds Elasticsearch max_result_window (${skip + size} > ${maxResultWindow}). Falling back to Prisma.`);
    throw new Error('Pagination exceeds Elasticsearch limits');
  }

  // Determine if we should use exploratory mode (no search criteria)
  const isExploratoryMode = !search && !from && !to && !artist && categories.length === 0 && keywords.length === 0;
  
  const body: any = {
    from: skip,
    size,
    query: {
      bool: {
        must,
        filter
      }
    }
  };

  if (isExploratoryMode) {
    // Use random scoring for exploratory mode
    body.query.bool.must.push({
      function_score: {
        query: { match_all: {} },
        random_score: {
          seed: Math.floor(Date.now() / (1000 * 60 * 5)) // Changes every 5 minutes for more variety
        }
      }
    });
  } else {
    // Use normal sorting for search mode - updated for new schema
    body.sort = [
      { title: { order: 'asc' } },
      { titleTxt: { order: 'asc' } },
      { id: { order: 'asc' } }
    ];
  }

  try {
    const result = await getClient().search(INDICES.ARTWORKS, body);

    // Check if we hit the max_result_window limit
    const total = result.hits.total.value;
    const maxResultWindow = 50000;
    const isLimited = result.hits.total.relation === 'gte' || total >= maxResultWindow;

    // Return the results even if count is limited - let the fallback handle accurate counting
    return {
      artworks: result.hits.hits.map((hit: any) => ({
        ...hit._source,
        _score: hit._score
      })),
      total: total,
      isCountLimited: isLimited // Flag to indicate count might not be accurate
    };
  } catch (error) {
    console.error('Error searching artworks:', error);
    throw error;
  }
}

// Search persons (artists) using AWS OpenSearch - updated for new schema
export async function searchArtists(params: {
  search?: string;
  page?: number;
  pageSize?: number;
  nationality?: string;
  gender?: string;
}) {
  const {
    search = '',
    page = 1,
    pageSize = 10,
    nationality,
    gender
  } = params;

  const skip = (page - 1) * pageSize;
  const size = pageSize;

  const must: any[] = [];
  const filter: any[] = [];

  // Text search - updated for new schema
  if (search) {
    must.push({
      multi_match: {
        query: search,
        fields: [
          'nameEn^2',
          'nameDe^2',
          'first^2',
          'name^2',
          'sortName^1.5',
          'dateEn^1',
          'dateDe^1'
        ],
        type: 'best_fields',
        fuzziness: 'AUTO'
      }
    });
  }

  // Nationality filter - removed since it's not in the new schema
  // if (nationality) {
  //   filter.push({ term: { nationality } });
  // }

  // Gender filter - removed since it's not in the new schema
  // if (gender) {
  //   filter.push({ term: { gender } });
  // }

  const body = {
    from: skip,
    size,
    query: {
      bool: {
        must,
        filter
      }
    },
    sort: [
      { 'name.keyword': { order: 'asc' } },
      { 'nameEn.keyword': { order: 'asc' } },
      { 'nameDe.keyword': { order: 'asc' } }
    ]
  };

  try {
    const result = await getClient().search(INDICES.ARTISTS, body);

    return {
      artists: result.hits.hits.map((hit: any) => ({
        ...hit._source,
        _score: hit._score
      })),
      total: result.hits.total.value
    };
  } catch (error) {
    console.error('Error searching artists:', error);
    throw error;
  }
}
