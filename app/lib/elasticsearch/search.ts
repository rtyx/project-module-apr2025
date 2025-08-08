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

  // Text search
  if (search) {
    must.push({
      multi_match: {
        query: search,
        fields: [
          'title^3',
          'alternativeTitles^2',
          'technique^2',
          'credit^2',
          'personsDisplay^2',
          'searchText'
        ],
        type: 'best_fields',
        fuzziness: 'AUTO'
      }
    });
  }

  // Date range filter
  if (from || to) {
    const range: any = {};
    if (from) range.gte = from;
    if (to) range.lte = to;
    filter.push({ range: { dateFrom: range } });
  }

  // Image filter
  if (withImages) {
    filter.push({
      bool: {
        must_not: [
          { term: { multimediaReference: '0.jpg' } }
        ]
      }
    });
  }

  // Artist filter
  if (artist) {
    try {
      const name = artist.replace(/\s*\(\d{4}\)$/, '').trim();
      const yearMatch = artist.match(/\((\d{4})\)/);

      if (yearMatch) {
        const year = parseInt(yearMatch[1]);
        filter.push({
          bool: {
            must: [
              { match: { personsDisplay: name } },
              { range: { dateFrom: { gte: year - 10, lte: year + 10 } } }
            ]
          }
        });
      } else {
        filter.push({ match: { personsDisplay: name } });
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
      { multimediaReference: { order: 'asc' } },
      { title: { order: 'asc' } }
    ]
  };

  try {
    const result = await getClient().search(INDICES.ARTWORKS, body);

    return {
      artworks: result.hits.hits.map((hit: any) => ({
        ...hit._source,
        _score: hit._score
      })),
      total: result.hits.total.value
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
      { name: { order: 'asc' } }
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
