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
  ARTWORKS: 'artworks',
  ARTISTS: 'artists',
} as const;

// Search artworks using AWS OpenSearch
export async function searchArtworks(params: {
  search?: string;
  page?: number;
  pageSize?: number;
  from?: number;
  to?: number;
  withImages?: boolean;
  artist?: string;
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
                  'alternativeTitles^3'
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
                  'title^3'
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
                  'alternativeTitles^3',
                  'technique^2',
                  'credit^2',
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
                  'alternativeTitles^3',
                  'technique^2',
                  'credit^2',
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
                  'alternativeTitles^1.5',
                  'technique^1',
                  'credit^1',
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
              { wildcard: { 'title': { value: `*${search.toLowerCase()}*`, boost: 1 } } }
            ]
          }
        });
      }
    }
  }

  // Date range filter
  if (from || to) {
    const range: any = {};
    if (from) range.gte = from;
    if (to) range.lte = to;
    filter.push({ range: { dateFrom: range } });
  }

  // Image filter - use hasImageInS3 field for accurate image availability
  if (withImages) {
    filter.push({
      term: { hasImageInS3: true }
    });
  }

  // Artist filter (exact match only)
  if (artist) {
    try {
      const name = artist.replace(/\s*\(\d{4}\)$/, '').trim();
      const yearMatch = artist.match(/\((\d{4})\)/);

      if (yearMatch) {
        const year = parseInt(yearMatch[1]);
        filter.push({
          bool: {
            must: [
              { 
                match_phrase: { 
                  personsDisplay: {
                    query: name,
                    slop: 0 // No word reordering allowed
                  }
                }
              },
              { range: { dateFrom: { gte: year - 10, lte: year + 10 } } }
            ]
          }
        });
      } else {
        // Use exact phrase matching for artist names
        filter.push({ 
          match_phrase: { 
            personsDisplay: {
              query: name,
              slop: 0 // Exact phrase match, no word reordering
            }
          }
        });
      }
    } catch (error) {
      console.warn('Error parsing artist filter:', error);
    }
  }

  // Categories filter
  if (categories.length > 0) {
    filter.push({ terms: { category: categories } });
  }

  // Keywords filter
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
    // Use normal sorting for search mode
    body.sort = [
      { multimediaReference: { order: 'asc' } },
      { title: { order: 'asc' } }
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

// Search artists using AWS OpenSearch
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

  // Text search
  if (search) {
    must.push({
      multi_match: {
        query: search,
        fields: [
          'first^2',
          'name^2',
          'birthPlace',
          'birthCountry'
        ],
        type: 'best_fields',
        fuzziness: 'AUTO'
      }
    });
  }

  // Nationality filter
  if (nationality) {
    filter.push({ term: { nationality } });
  }

  // Gender filter
  if (gender) {
    filter.push({ term: { gender } });
  }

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
      { 'name.keyword': { order: 'asc' } }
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
