import { esLogger } from '@/app/lib/logger';
import { Client } from '@elastic/elasticsearch';
import type { ChunkDoc } from '../types';

export const ES_INDEX = 'khz-chunks';

// TypeScript interfaces
export interface ESFilters {
  type?: string | string[];
  personIds?: number | number[];
  artworkIds?: number | number[];
  lang?: string | string[];
  section?: string | string[];
  sourceType?: string | string[];
}

export interface SearchHit {
  _id: string;
  _score: number;
  _source: ChunkDoc;
  highlight?: Record<string, string[]>;
}

export interface SearchResult {
  id: string;
  src: ChunkDoc;
  score: number;
  hi?: Record<string, string[]>;
}

export interface SearchResponse {
  hits: SearchHit[];
}

export interface MergeOptions {
  vectorWeight?: number;
  lexicalWeight?: number;
  maxResults?: number;
}

// Configuration objects
const INDEX_SETTINGS = {
  analysis: {
    analyzer: {
      khz_text: { type: 'standard', stopwords: '_none_' },
    },
  },
};

const getIndexMappings = (dims: number) => ({
  properties: {
    id: { type: 'keyword' },
    type: { type: 'keyword' },
    sourceId: {
      type: 'keyword',
    },
    lang: { type: 'keyword' },
    chunk: { type: 'text', analyzer: 'khz_text' },
    tokens: { type: 'integer' },
    title: { type: 'text', fields: { kw: { type: 'keyword' } } },
    yearFrom: { type: 'keyword' },
    onView: { type: 'boolean' },
    personSort: { type: 'keyword' },
    personIds: { type: 'keyword' },
    categories: { type: 'keyword' },
    systematics: { type: 'keyword' },
    section: {
      type: 'text',
      fields: { keyword: { type: 'keyword', ignore_above: 256 } },
    },
    entities: { type: 'keyword' },
    currentLocation: { type: 'text' },
    creditline: { type: 'text' },
    priority: { type: 'rank_feature' },
    embedding: {
      type: 'dense_vector',
      dims,
      index: true,
      similarity: 'cosine',
    },
    sourceType: { type: 'keyword' },
    sourceUrl: { type: 'keyword' },
    extractedAt: { type: 'date' },
  },
});

/**
 * Custom error class for Elasticsearch operations
 *
 * Provides structured error handling with operation context and debugging information.
 * Includes the specific ES operation that failed and additional context data.
 */
class ESError extends Error {
  constructor(
    message: string,
    public operation: string,
    public context?: Record<string, any>
  ) {
    super(`[ES:${operation}] ${message}`);
    this.name = 'ESError';
  }
}

// Logging utility
function logOperation(
  level: 'info' | 'warn' | 'error',
  operation: string,
  context?: Record<string, any>
) {
  switch (level) {
    case 'info':
      esLogger.info(context || {}, operation);
      break;
    case 'warn':
      esLogger.warn(context || {}, operation);
      break;
    case 'error':
      esLogger.error(context || {}, operation);
      break;
  }
}

// Input validation
function validateSearchParams(k: number, embedding?: number[]) {
  if (k <= 0 || k > 1000) {
    throw new ESError(`Invalid k value: ${k}. Must be between 1 and 1000`, 'validation');
  }
  if (embedding && embedding.length === 0) {
    throw new ESError('Empty embedding vector provided', 'validation');
  }
}

function validateEnvironment(): void {
  const required = ['ES_URL'];
  const missing = required.filter(key => !process.env[key]);
  if (missing.length > 0) {
    throw new ESError(
      `Missing required environment variables: ${missing.join(', ')}`,
      'initialization'
    );
  }
}

// Client singleton with proper configuration
let _esClient: Client | null = null;

/**
 * Get or create the Elasticsearch client instance
 *
 * Implements singleton pattern to ensure single ES client instance across the application.
 * Supports multiple authentication methods (API key, username/password).
 * Includes proper timeout and retry configuration for production use.
 *
 * @returns Configured Elasticsearch client instance
 * @throws ESError when required environment variables are missing
 *
 * @example
 * ```typescript
 * const client = esClient();
 * const result = await client.search({ index: 'my-index' });
 * ```
 */
export function esClient(): Client {
  if (!_esClient) {
    validateEnvironment();

    const node = process.env.ES_URL!;
    const apiKey = process.env.ES_API_KEY;
    const username = process.env.ES_USERNAME;
    const password = process.env.ES_PASSWORD;

    let auth;
    if (apiKey) {
      auth = { apiKey };
    } else if (username && password) {
      auth = { username, password };
    } else {
      auth = undefined;
    }

    _esClient = new Client({
      node,
      auth,
      requestTimeout: 30000,
      pingTimeout: 3000,
      maxRetries: 3,
    });
  }

  return _esClient;
}

export async function closeESClient(): Promise<void> {
  if (_esClient) {
    await _esClient.close();
    _esClient = null;
  }
}

// Utility wrapper for ES operations
async function withESOperation<T>(
  operation: string,
  fn: () => Promise<T>,
  context?: Record<string, any>
): Promise<T> {
  const startTime = Date.now();
  try {
    const result = await fn();

    // Only log info messages if LOG_LEVEL allows it (not set to 'error')
    if (process.env.NODE_ENV !== 'production' && process.env.LOG_LEVEL !== 'error') {
      logOperation('info', operation, {
        ...context,
        duration: Date.now() - startTime,
      });
    }

    return result;
  } catch (error: any) {
    logOperation('error', operation, {
      ...context,
      error: error.message,
      duration: Date.now() - startTime,
    });
    throw new ESError(error.message, operation, context);
  }
}

/**
 * Build Elasticsearch filter clauses from structured filter parameters
 *
 * Converts high-level filter parameters into Elasticsearch bool query must clauses.
 * Handles array and single values, with automatic null filtering.
 *
 * @param filters - Filter parameters for search refinement
 * @returns Array of Elasticsearch terms queries for use in bool.must clause
 *
 * @example
 * ```typescript
 * const clauses = buildFilterClauses({
 *   type: ['artwork', 'person'],
 *   lang: 'en',
 *   sourceId: [123, 456]
 * });
 * // Returns: [{ terms: { type: ['artwork', 'person'] }}, ...]
 * ```
 */
export function buildFilterClauses(filters?: ESFilters) {
  const must: any[] = [];
  if (!filters) return must;

  const addTerms = (field: string, val: unknown) => {
    if (val == null) return;
    const arr = Array.isArray(val) ? val.filter(v => v != null) : [val];
    if (arr.length > 0) must.push({ terms: { [field]: arr } });
  };

  addTerms('type', filters.type);

  // Handle entity-specific filtering with OR logic
  // Find documents that match EITHER personIds OR artworkIds (or both)
  const entityFilters = [];
  if (filters.personIds != null) {
    const personArr = Array.isArray(filters.personIds)
      ? filters.personIds.filter(v => v != null)
      : [filters.personIds];
    if (personArr.length > 0) {
      entityFilters.push({ terms: { personIds: personArr } });
    }
  }
  if (filters.artworkIds != null) {
    const artworkArr = Array.isArray(filters.artworkIds)
      ? filters.artworkIds.filter(v => v != null)
      : [filters.artworkIds];
    if (artworkArr.length > 0) {
      entityFilters.push({ terms: { artworkIds: artworkArr } });
    }
  }

  // If we have entity filters, combine them with OR logic
  if (entityFilters.length === 1) {
    must.push(entityFilters[0]);
  } else if (entityFilters.length > 1) {
    must.push({ bool: { should: entityFilters, minimum_should_match: 1 } });
  }

  addTerms('lang', filters.lang);
  if (filters.section) addTerms('section', filters.section);
  if (filters.sourceType) addTerms('sourceType', filters.sourceType);

  return must;
}

// Index management utilities
async function deleteExistingIndex(es: Client, indexName: string): Promise<void> {
  return withESOperation('deleteIndex', async () => {
    try {
      const aliasInfo = await es.indices.getAlias({ name: indexName });
      const concreteIndices = Object.keys(aliasInfo);

      if (concreteIndices.length > 0) {
        logOperation('info', 'deleteAliasedIndices', {
          indices: concreteIndices,
        });
        const deletionResults = await Promise.allSettled(
          concreteIndices.map(async index => {
            await es.indices.delete({ index });
            return index;
          })
        );

        const failures = deletionResults.filter(r => r.status === 'rejected');
        if (failures.length > 0) {
          logOperation('warn', 'partialIndexDeletion', {
            failures: failures.length,
          });
        }
      }
    } catch (error) {
      logOperation('warn', 'aliasDeletionFailed', { error, index: indexName });
      const exists = await es.indices.exists({ index: indexName });
      if (exists) {
        await es.indices.delete({ index: indexName });
        logOperation('info', 'directIndexDeleted', { index: indexName });
      }
    }
  });
}

async function indexExists(es: Client, indexName: string): Promise<boolean> {
  return withESOperation('checkIndexExists', async () => {
    try {
      return await es.indices.exists({ index: indexName });
    } catch {
      return false;
    }
  });
}

async function createIndexWithMappings(es: Client, indexName: string, dims: number): Promise<void> {
  return withESOperation(
    'createIndex',
    async () => {
      await es.indices.create({
        index: indexName,
        settings: INDEX_SETTINGS as any,
        mappings: getIndexMappings(dims) as any,
      });
    },
    { index: indexName, dims }
  );
}

/**
 * Ensure Elasticsearch index exists with proper mappings and settings
 *
 * Creates the index if it doesn't exist, or optionally recreates it entirely.
 * Configures custom analyzers, field mappings, and dense vector settings for embeddings.
 *
 * @param dims - Dimensionality of the embedding vectors (e.g., 1536 for OpenAI embeddings)
 * @param forceRecreate - Whether to delete and recreate existing index
 * @throws ESError on index creation failures
 *
 * @example
 * ```typescript
 * await ensureIndex(1536); // Create index if not exists
 * await ensureIndex(1536, true); // Force recreate with new settings
 * ```
 */
export async function ensureIndex(dims: number, forceRecreate = false): Promise<void> {
  return withESOperation(
    'ensureIndex',
    async () => {
      const es = esClient();

      if (forceRecreate) {
        await deleteExistingIndex(es, ES_INDEX);
      } else {
        const exists = await indexExists(es, ES_INDEX);
        if (exists) {
          return;
        }
      }

      await createIndexWithMappings(es, ES_INDEX, dims);
      logOperation('info', 'indexCreated', { index: ES_INDEX });
    },
    { dims, forceRecreate }
  );
}

/**
 * Perform bulk insert/update operations on Elasticsearch index
 *
 * Efficiently indexes multiple documents with automatic chunking for large datasets.
 * Handles error reporting and provides detailed failure diagnostics.
 *
 * @param docs - Array of chunk documents to index
 * @param refresh - Whether to refresh index after operation (impacts performance)
 * @returns Object containing the number of successfully indexed items
 * @throws ESError when bulk operation encounters errors
 *
 * @example
 * ```typescript
 * const docs = [
 *   { id: '1', type: 'artwork', chunk: 'Description...', embedding: [...] },
 *   { id: '2', type: 'person', chunk: 'Biography...', embedding: [...] }
 * ];
 * const result = await bulkUpsert(docs, true);
 * console.log(`Indexed ${result.items} documents`);
 * ```
 */
export async function bulkUpsert(docs: ChunkDoc[], refresh = false): Promise<{ items: number }> {
  if (!docs.length) return { items: 0 };

  return withESOperation(
    'bulkUpsert',
    async () => {
      const es = esClient();

      // Process in chunks for very large datasets
      const CHUNK_SIZE = 1000;
      if (docs.length > CHUNK_SIZE) {
        let totalItems = 0;
        for (let i = 0; i < docs.length; i += CHUNK_SIZE) {
          const chunk = docs.slice(i, i + CHUNK_SIZE);
          const result = await bulkUpsert(chunk, false);
          totalItems += result.items;
        }

        if (refresh) {
          await refreshIndex();
        }

        return { items: totalItems };
      }

      // Build body more efficiently
      const body = new Array(docs.length * 2);
      for (let i = 0; i < docs.length; i++) {
        body[i * 2] = { index: { _index: ES_INDEX, _id: docs[i].id } };
        body[i * 2 + 1] = docs[i];
      }

      const resp = await es.bulk({
        body,
        refresh: refresh ? 'wait_for' : false,
      });

      if (resp.errors) {
        const errorItems = resp.items.filter((it: any) => it.index?.error);
        const errorSummary = errorItems
          .slice(0, 3)
          .map(it => {
            const error = it.index?.error;
            return `${error?.type}: ${error?.reason} (caused by: ${error?.caused_by?.reason || 'unknown'})`;
          })
          .join('; ');

        // Log detailed errors for debugging
        esLogger.error(
          `Detailed bulk upsert errors - Total: ${errorItems.length}, Sample errors: ${JSON.stringify(
            errorItems.slice(0, 5).map(it => ({
              docId: it.index?._id,
              error: it.index?.error,
            })),
            null,
            2
          )}`
        );

        throw new ESError(
          `Bulk upsert failed: ${errorItems.length}/${docs.length} items had errors. First errors: ${errorSummary}`,
          'bulkUpsert'
        );
      }

      return { items: docs.length };
    },
    { docCount: docs.length }
  );
}

/**
 * Perform BM25-based lexical search on cultural heritage content
 *
 * Executes multi-field text search with custom field boosting optimized for museum content.
 * Prioritizes chunk content, titles, categories, and systematic classifications.
 * Includes section-based boosting and priority ranking features.
 *
 * @param q - Search query string
 * @param k - Maximum number of results to return (default: 50)
 * @param filters - Optional filters to refine search results
 * @returns Search response with scored hits and highlighting
 *
 * @example
 * ```typescript
 * const results = await lexicalSearch('impressionist paintings', 20, {
 *   type: 'artwork',
 *   lang: 'en'
 * });
 * console.log(`Found ${results.hits.length} matching artworks`);
 * ```
 */
export async function lexicalSearch(
  q: string,
  k = 50,
  filters?: ESFilters
): Promise<SearchResponse> {
  validateSearchParams(k);

  return withESOperation(
    'lexicalSearch',
    async () => {
      const es = esClient();
      const must = buildFilterClauses(filters);

      const body = {
        size: k,
        query: {
          bool: {
            must: [
              {
                multi_match: {
                  query: q,
                  fields: ['chunk^4', 'title^2', 'categories', 'systematics'],
                  type: 'most_fields' as const,
                },
              },
            ],
            filter: must,
            should: [
              {
                term: {
                  'section.keyword': {
                    value: 'overview',
                    boost: 1.5,
                  },
                },
              },
              {
                term: {
                  'section.keyword': {
                    value: 'description',
                    boost: 1.3,
                  },
                },
              },
              {
                term: {
                  'section.keyword': {
                    value: 'provenance',
                    boost: 1.0,
                  },
                },
              },
              {
                rank_feature: {
                  field: 'priority',
                },
              },
            ],
            minimum_should_match: 0,
          },
        },
        highlight: { fields: { chunk: {} } },
      };

      const res = await es.search({
        index: ES_INDEX,
        ...body,
      });

      return res.hits as SearchResponse;
    },
    {
      query: q.slice(0, 100),
      k,
      filterCount: Object.keys(filters || {}).length,
    }
  );
}

/**
 * Perform k-nearest neighbor vector similarity search
 *
 * Searches for semantically similar content using dense vector embeddings.
 * Uses cosine similarity with optimized candidate selection for performance.
 * Automatically adjusts candidate pool size based on requested results.
 *
 * @param embedding - Query embedding vector (typically 1536 dimensions for OpenAI)
 * @param k - Number of nearest neighbors to retrieve (default: 50)
 * @param filters - Optional filters to constrain search space
 * @returns Search response with similarity-scored hits
 *
 * @example
 * ```typescript
 * const queryEmbedding = await openai.embeddings.create({
 *   model: 'text-embedding-3-small',
 *   input: 'Renaissance paintings'
 * });
 * const results = await knnSearch(queryEmbedding.data[0].embedding, 10);
 * ```
 */
export async function knnSearch(
  embedding: number[],
  k = 50,
  filters?: ESFilters
): Promise<SearchResponse> {
  validateSearchParams(k, embedding);

  return withESOperation(
    'knnSearch',
    async () => {
      const es = esClient();
      const filter = { bool: { must: buildFilterClauses(filters) } };

      const body = {
        knn: {
          field: 'embedding',
          query_vector: embedding,
          k,
          num_candidates: Math.min(k * 12, Math.max(k * 6, 150)),
          filter,
        },
        _source: true,
        size: k,
      };

      const res = await es.search({
        index: ES_INDEX,
        ...body,
      });

      return res.hits as SearchResponse;
    },
    {
      embeddingDims: embedding.length,
      k,
      filterCount: Object.keys(filters || {}).length,
    }
  );
}

/**
 * Merge vector and lexical search results using weighted score combination
 *
 * Combines semantic (vector) and lexical (BM25) search results with configurable weights.
 * Normalizes scores to [0,1] range for fair combination and handles duplicate documents.
 * Replaces complex Reciprocal Rank Fusion (RRF) with simpler weighted approach.
 *
 * @param vectorResults - KNN search results or null
 * @param lexicalResults - BM25 search results or null
 * @param options - Merge configuration with weights and result limits
 * @returns Combined and sorted search results with hybrid scores
 *
 * @example
 * ```typescript
 * const combined = weightedMerge(vectorResults, lexicalResults, {
 *   vectorWeight: 0.7,
 *   lexicalWeight: 0.3,
 *   maxResults: 20
 * });
 * ```
 */
export function weightedMerge(
  vectorResults: SearchResponse | null,
  lexicalResults: SearchResponse | null,
  options: MergeOptions = {}
): SearchResult[] {
  const { vectorWeight = 0.7, lexicalWeight = 0.3, maxResults = 10 } = options;

  const vectorHits = vectorResults?.hits ?? [];
  const lexicalHits = lexicalResults?.hits ?? [];

  if (vectorHits.length === 0 && lexicalHits.length === 0) {
    return [];
  }

  // Normalize scores to [0,1] range for fair combination
  const normalizeScores = (hits: SearchHit[]) => {
    if (!hits.length) return [];
    const maxScore = Math.max(...hits.map(h => h._score));
    return hits.map(h => ({ ...h, normalizedScore: h._score / maxScore }));
  };

  const normVector = normalizeScores(vectorHits);
  const normLexical = normalizeScores(lexicalHits);

  // Combine scores with weighted approach
  const scoreMap = new Map<string, SearchResult>();

  normVector.forEach(hit => {
    scoreMap.set(hit._id, {
      id: hit._id,
      src: hit._source,
      score: (hit as any).normalizedScore * vectorWeight,
      hi: hit.highlight,
    });
  });

  normLexical.forEach(hit => {
    const existing = scoreMap.get(hit._id);
    const lexicalScore = (hit as any).normalizedScore * lexicalWeight;

    if (existing) {
      existing.score += lexicalScore;
      existing.hi = hit.highlight || existing.hi;
    } else {
      scoreMap.set(hit._id, {
        id: hit._id,
        src: hit._source,
        score: lexicalScore,
        hi: hit.highlight,
      });
    }
  });

  return Array.from(scoreMap.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults);
}

/**
 * Perform unified hybrid search combining lexical and vector approaches
 *
 * Executes parallel BM25 and k-NN searches, then merges results using weighted combination.
 * This is the primary search interface for the RAG system, providing both keyword matching
 * and semantic similarity in a single operation.
 *
 * @param query - User search query string
 * @param embedding - Query embedding vector for semantic search
 * @param k - Number of final results to return (searches 2*k from each method)
 * @param filters - Optional search filters
 * @param options - Merge options for combining results
 * @returns Hybrid search results sorted by combined score
 *
 * @example
 * ```typescript
 * const results = await hybridSearch(
 *   'impressionist landscape paintings',
 *   queryEmbedding,
 *   10,
 *   { type: 'artwork', lang: 'en' },
 *   { vectorWeight: 0.6, lexicalWeight: 0.4 }
 * );
 * ```
 */
export async function hybridSearch(
  query: string,
  embedding: number[],
  k = 50,
  filters?: ESFilters,
  options?: MergeOptions
): Promise<SearchResult[]> {
  return withESOperation(
    'hybridSearch',
    async () => {
      // Execute both searches in parallel
      const [vectorResults, lexicalResults] = await Promise.all([
        knnSearch(embedding, k * 2, filters),
        lexicalSearch(query, k * 2, filters),
      ]);

      return weightedMerge(vectorResults, lexicalResults, {
        ...options,
        maxResults: k,
      });
    },
    { query: query.slice(0, 100), embeddingDims: embedding.length, k }
  );
}

export async function refreshIndex(): Promise<void> {
  return withESOperation('refreshIndex', async () => {
    const es = esClient();
    await es.indices.refresh({ index: ES_INDEX });
  });
}

export async function forceRecreateIndex(dims: number): Promise<void> {
  return ensureIndex(dims, true);
}

// Legacy RRF function for backward compatibility (deprecated)
export function rrfMerge(knn: any, bm25: any, k = 10): SearchResult[] {
  esLogger.warn('rrfMerge is deprecated, use weightedMerge instead');
  return weightedMerge(knn, bm25, { maxResults: k });
}
