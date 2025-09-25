import { esLogger } from '@/app/lib/logger';
import {
  buildFilterClauses,
  bulkUpsert,
  closeESClient,
  ensureIndex,
  ES_INDEX,
  esClient,
  type ESFilters,
  forceRecreateIndex,
  hybridSearch,
  knnSearch,
  lexicalSearch,
  refreshIndex,
  rrfMerge,
  weightedMerge,
} from '@/rag/stores/es';
import { Lang } from '@/rag/types';
import { Client } from '@elastic/elasticsearch';

// Mock the Elasticsearch client
jest.mock('@elastic/elasticsearch', () => ({
  Client: jest.fn(),
}));

// Mock the logger
jest.mock('@/app/lib/logger', () => ({
  esLogger: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

const MockedClient = Client as jest.MockedClass<typeof Client>;

describe('Elasticsearch Store', () => {
  let mockESClient: jest.Mocked<any>;

  beforeEach(() => {
    jest.clearAllMocks();

    // Set up environment variables
    process.env.ES_URL = 'http://localhost:9200';
    process.env.ES_API_KEY = 'test-api-key';

    // Create mock ES client
    mockESClient = {
      indices: {
        exists: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
        refresh: jest.fn(),
        getAlias: jest.fn(),
      },
      search: jest.fn(),
      bulk: jest.fn(),
      close: jest.fn(),
      ping: jest.fn(),
    };

    MockedClient.mockImplementation(() => mockESClient);
  });

  afterEach(async () => {
    // Ensure client singleton is closed so next test can re-init with new env
    await closeESClient();
  });

  describe('esClient', () => {
    it('should create client with API key authentication', () => {
      const client = esClient();

      expect(MockedClient).toHaveBeenCalledWith({
        node: 'http://localhost:9200',
        auth: { apiKey: 'test-api-key' },
        requestTimeout: 30000,
        pingTimeout: 3000,
        maxRetries: 3,
      });
      expect(client).toBe(mockESClient);
    });

    it('should create client with username/password authentication', async () => {
      delete process.env.ES_API_KEY;
      process.env.ES_USERNAME = 'elastic';
      process.env.ES_PASSWORD = 'password';

      await closeESClient();
      esClient();

      expect(MockedClient).toHaveBeenCalledWith({
        node: 'http://localhost:9200',
        auth: { username: 'elastic', password: 'password' },
        requestTimeout: 30000,
        pingTimeout: 3000,
        maxRetries: 3,
      });
    });

    it('should create client without authentication if not provided', async () => {
      delete process.env.ES_API_KEY;
      delete process.env.ES_USERNAME;
      delete process.env.ES_PASSWORD;

      await closeESClient();
      esClient();

      expect(MockedClient).toHaveBeenCalledWith({
        node: 'http://localhost:9200',
        auth: undefined,
        requestTimeout: 30000,
        pingTimeout: 3000,
        maxRetries: 3,
      });
    });

    it('should throw error if ES_URL is missing', async () => {
      delete process.env.ES_URL;

      await closeESClient();

      expect(() => esClient()).toThrow('Missing required environment variables: ES_URL');
    });

    it('should return singleton client instance', () => {
      const client1 = esClient();
      const client2 = esClient();

      expect(client1).toBe(client2);
      expect(MockedClient).toHaveBeenCalledTimes(1);
    });
  });

  describe('closeESClient', () => {
    it('should close existing client', async () => {
      esClient(); // Create client
      await closeESClient();

      expect(mockESClient.close).toHaveBeenCalled();
    });

    it('should handle closing when no client exists', async () => {
      await expect(closeESClient()).resolves.not.toThrow();
    });
  });

  describe('buildFilterClauses', () => {
    it('should build empty filter for no filters', () => {
      const result = buildFilterClauses();
      expect(result).toEqual([]);
    });

    it('should build filter for single values', () => {
      const filters: ESFilters = {
        type: 'artwork',
        artworkIds: 123,
        lang: 'en',
      };

      const result = buildFilterClauses(filters);

      expect(result).toEqual([
        { terms: { type: ['artwork'] } },
        { terms: { artworkIds: [123] } },
        { terms: { lang: ['en'] } },
      ]);
    });

    it('should build filter for array values', () => {
      const filters: ESFilters = {
        type: ['artwork', 'person'],
        artworkIds: [123, 456],
        lang: ['en', 'de'],
      };

      const result = buildFilterClauses(filters);

      expect(result).toEqual([
        { terms: { type: ['artwork', 'person'] } },
        { terms: { artworkIds: [123, 456] } },
        { terms: { lang: ['en', 'de'] } },
      ]);
    });

    it('should filter out null/undefined values', () => {
      const filters: ESFilters = {
        type: ['artwork', null as any, 'person'],
        artworkIds: undefined,
        lang: 'en',
      };

      const result = buildFilterClauses(filters);

      expect(result).toEqual([
        { terms: { type: ['artwork', 'person'] } },
        { terms: { lang: ['en'] } },
      ]);
    });

    it('should handle optional fields', () => {
      const filters: ESFilters = {
        type: 'artwork',
        section: 'description' as const,
        sourceType: 'wikipedia',
      };

      const result = buildFilterClauses(filters);

      expect(result).toEqual([
        { terms: { type: ['artwork'] } },
        { terms: { section: ['description'] } },
        { terms: { sourceType: ['wikipedia'] } },
      ]);
    });
  });

  describe('ensureIndex', () => {
    it('should create index if it does not exist', async () => {
      mockESClient.indices.exists.mockResolvedValue(false);
      mockESClient.indices.create.mockResolvedValue({ acknowledged: true });

      await ensureIndex(1536);

      expect(mockESClient.indices.exists).toHaveBeenCalledWith({
        index: ES_INDEX,
      });
      expect(mockESClient.indices.create).toHaveBeenCalledWith({
        index: ES_INDEX,
        settings: expect.any(Object),
        mappings: expect.any(Object),
      });
    });

    it('should not create index if it already exists', async () => {
      mockESClient.indices.exists.mockResolvedValue(true);

      await ensureIndex(1536);

      expect(mockESClient.indices.exists).toHaveBeenCalledWith({
        index: ES_INDEX,
      });
      expect(mockESClient.indices.create).not.toHaveBeenCalled();
    });

    it('should force recreate index when requested', async () => {
      mockESClient.indices.getAlias.mockResolvedValue({});
      mockESClient.indices.exists.mockResolvedValue(true);
      mockESClient.indices.delete.mockResolvedValue({ acknowledged: true });
      mockESClient.indices.create.mockResolvedValue({ acknowledged: true });

      await ensureIndex(1536, true);

      expect(mockESClient.indices.create).toHaveBeenCalled();
    });

    it('should handle index creation with different embedding dimensions', async () => {
      mockESClient.indices.exists.mockResolvedValue(false);
      mockESClient.indices.create.mockResolvedValue({ acknowledged: true });

      await ensureIndex(768);

      expect(mockESClient.indices.create).toHaveBeenCalledWith(
        expect.objectContaining({
          mappings: expect.objectContaining({
            properties: expect.objectContaining({
              embedding: expect.objectContaining({
                dims: 768,
              }),
            }),
          }),
        })
      );
    });
  });

  describe('bulkUpsert', () => {
    const mockDocs = [
      {
        id: 'doc1',
        type: 'artwork' as const,
        sourceId: 123,
        lang: 'en' as const,
        chunk: 'Test chunk 1',
        title: 'Test Title 1',
        section: 'description' as const,
        tokens: 10,
        embedding: new Array(1536).fill(0.1),
        priority: 1,
      },
      {
        id: 'doc2',
        type: 'person' as const,
        sourceId: 456,
        lang: 'en' as const,
        chunk: 'Test chunk 2',
        title: 'Test Title 2',
        section: 'bio' as const,
        tokens: 15,
        embedding: new Array(1536).fill(0.2),
        priority: 1,
      },
    ];

    it('should handle empty document array', async () => {
      const result = await bulkUpsert([]);
      expect(result).toEqual({ items: 0 });
      expect(mockESClient.bulk).not.toHaveBeenCalled();
    });

    it('should successfully bulk upsert documents', async () => {
      mockESClient.bulk.mockResolvedValue({
        errors: false,
        items: [{ index: { _id: 'doc1', status: 201 } }, { index: { _id: 'doc2', status: 201 } }],
      });

      const result = await bulkUpsert(mockDocs);

      expect(result).toEqual({ items: 2 });
      expect(mockESClient.bulk).toHaveBeenCalledWith({
        body: [
          { index: { _index: ES_INDEX, _id: 'doc1' } },
          mockDocs[0],
          { index: { _index: ES_INDEX, _id: 'doc2' } },
          mockDocs[1],
        ],
        refresh: false,
      });
    });

    it('should handle bulk upsert with refresh', async () => {
      mockESClient.bulk.mockResolvedValue({
        errors: false,
        items: [{ index: { _id: 'doc1', status: 201 } }],
      });

      await bulkUpsert([mockDocs[0]], true);

      expect(mockESClient.bulk).toHaveBeenCalledWith({
        body: expect.any(Array),
        refresh: 'wait_for',
      });
    });

    it('should handle large document batches by chunking', async () => {
      // Create array of 1500 documents to trigger chunking
      const largeDocs = Array.from({ length: 1500 }, (_, i) => ({
        ...mockDocs[0],
        id: `doc${i}`,
        sourceId: i,
      }));

      mockESClient.bulk.mockResolvedValue({
        errors: false,
        items: Array.from({ length: 1000 }, (_, i) => ({
          index: { _id: `doc${i}`, status: 201 },
        })),
      });

      mockESClient.indices.refresh.mockResolvedValue({ _shards: {} });

      const result = await bulkUpsert(largeDocs, true);

      expect(result.items).toBe(1500);
      expect(mockESClient.bulk).toHaveBeenCalledTimes(2); // 1000 + 500
      expect(mockESClient.indices.refresh).toHaveBeenCalled();
    });

    it('should handle bulk upsert errors', async () => {
      mockESClient.bulk.mockResolvedValue({
        errors: true,
        items: [
          { index: { _id: 'doc1', status: 201 } },
          {
            index: {
              _id: 'doc2',
              error: {
                type: 'version_conflict_engine_exception',
                reason: 'Document already exists',
                caused_by: { reason: 'Version conflict' },
              },
            },
          },
        ],
      });

      await expect(bulkUpsert(mockDocs)).rejects.toThrow(
        'Bulk upsert failed: 1/2 items had errors'
      );
    });
  });

  describe('lexicalSearch', () => {
    it('should perform lexical search with basic query', async () => {
      const mockResponse = {
        hits: [
          {
            _id: 'doc1',
            _score: 0.95,
            _source: {
              id: 'doc1',
              type: 'artwork' as const,
              sourceId: 123,
              lang: 'en' as const,
              chunk: 'Test artwork content',
              title: 'Test Artwork',
              priority: 1,
            },
            highlight: { chunk: ['Test <em>artwork</em> content'] },
          },
        ],
      };

      mockESClient.search.mockResolvedValue({ hits: mockResponse });

      const result = await lexicalSearch('artwork', 10);

      expect(mockESClient.search).toHaveBeenCalledWith({
        index: ES_INDEX,
        size: 10,
        query: {
          bool: {
            must: [
              {
                multi_match: {
                  query: 'artwork',
                  fields: ['chunk^4', 'title^2', 'categories', 'systematics'],
                  type: 'most_fields',
                },
              },
            ],
            filter: [],
            should: expect.any(Array),
            minimum_should_match: 0,
          },
        },
        highlight: { fields: { chunk: {} } },
      });

      expect(result).toBe(mockResponse);
    });

    it('should perform lexical search with filters', async () => {
      const mockResponse = { hits: [] };
      mockESClient.search.mockResolvedValue({ hits: mockResponse });

      const filters: ESFilters = {
        type: 'artwork',
        lang: 'en',
      };

      await lexicalSearch('painting', 20, filters);

      expect(mockESClient.search).toHaveBeenCalledWith({
        index: ES_INDEX,
        size: 20,
        query: {
          bool: {
            must: [
              {
                multi_match: {
                  query: 'painting',
                  fields: ['chunk^4', 'title^2', 'categories', 'systematics'],
                  type: 'most_fields',
                },
              },
            ],
            filter: [{ terms: { type: ['artwork'] } }, { terms: { lang: ['en'] } }],
            should: expect.any(Array),
            minimum_should_match: 0,
          },
        },
        highlight: { fields: { chunk: {} } },
      });
    });

    it('should validate search parameters', async () => {
      await expect(lexicalSearch('test', 0)).rejects.toThrow(
        'Invalid k value: 0. Must be between 1 and 1000'
      );

      await expect(lexicalSearch('test', 1001)).rejects.toThrow(
        'Invalid k value: 1001. Must be between 1 and 1000'
      );
    });
  });

  describe('knnSearch', () => {
    const mockEmbedding = new Array(1536).fill(0.1);

    it('should perform KNN search with embedding', async () => {
      const mockResponse = {
        hits: [
          {
            _id: 'doc1',
            _score: 0.95,
            _source: {
              id: 'doc1',
              type: 'artwork' as const,
              sourceId: 123,
              lang: 'en' as Lang,
              chunk: 'Similar content',
              priority: 1,
            },
          },
        ],
      };

      mockESClient.search.mockResolvedValue({ hits: mockResponse });

      const result = await knnSearch(mockEmbedding, 10);

      expect(mockESClient.search).toHaveBeenCalledWith({
        index: ES_INDEX,
        knn: {
          field: 'embedding',
          query_vector: mockEmbedding,
          k: 10,
          num_candidates: expect.any(Number),
          filter: { bool: { must: [] } },
        },
        _source: true,
        size: 10,
      });

      expect(result).toBe(mockResponse);
    });

    it('should perform KNN search with filters', async () => {
      const mockResponse = { hits: [] };
      mockESClient.search.mockResolvedValue({ hits: mockResponse });

      const filters: ESFilters = {
        type: 'person',
        lang: ['en', 'de'],
      };

      await knnSearch(mockEmbedding, 15, filters);

      expect(mockESClient.search).toHaveBeenCalledWith({
        index: ES_INDEX,
        knn: {
          field: 'embedding',
          query_vector: mockEmbedding,
          k: 15,
          num_candidates: expect.any(Number),
          filter: {
            bool: {
              must: [{ terms: { type: ['person'] } }, { terms: { lang: ['en', 'de'] } }],
            },
          },
        },
        _source: true,
        size: 15,
      });
    });

    it('should calculate num_candidates correctly', async () => {
      mockESClient.search.mockResolvedValue({ hits: { hits: [] } });

      // For k=10, num_candidates should be between 60 and 120
      await knnSearch(mockEmbedding, 10);
      expect(mockESClient.search).toHaveBeenCalledWith(
        expect.objectContaining({
          knn: expect.objectContaining({
            num_candidates: 120, // k * 12
          }),
        })
      );

      mockESClient.search.mockClear();

      // For k=20, num_candidates should be 150 (max of k*6=120 and 150)
      await knnSearch(mockEmbedding, 20);
      expect(mockESClient.search).toHaveBeenCalledWith(
        expect.objectContaining({
          knn: expect.objectContaining({
            num_candidates: 150, // max(k*6, 150)
          }),
        })
      );
    });

    it('should validate embedding parameter', async () => {
      await expect(knnSearch([], 10)).rejects.toThrow('Empty embedding vector provided');
    });
  });

  describe('weightedMerge', () => {
    const mockVectorHits = [
      {
        _id: 'doc1',
        _score: 0.9,
        _source: {
          id: 'doc1',
          type: 'artwork' as const,
          sourceId: 123,
          lang: 'en' as Lang,
          chunk: 'Vector result 1',
          priority: 1,
        },
        highlight: undefined,
      },
      {
        _id: 'doc2',
        _score: 0.8,
        _source: {
          id: 'doc2',
          type: 'artwork' as const,
          sourceId: 124,
          lang: 'en' as Lang,
          chunk: 'Vector result 2',
          priority: 1,
        },
        highlight: undefined,
      },
    ];

    const mockLexicalHits = [
      {
        _id: 'doc2',
        _score: 0.95,
        _source: {
          id: 'doc2',
          type: 'artwork' as const,
          sourceId: 125,
          lang: 'en' as Lang,
          chunk: 'Lexical result 2',
          priority: 1,
        },
        highlight: { chunk: ['<em>highlighted</em> text'] },
      },
      {
        _id: 'doc3',
        _score: 0.85,
        _source: {
          id: 'doc3',
          type: 'artwork' as const,
          sourceId: 126,
          lang: 'en' as Lang,
          chunk: 'Lexical result 3',
          priority: 1,
        },
        highlight: undefined,
      },
    ];

    it('should merge results with default weights', () => {
      const vectorResults = { hits: mockVectorHits };
      const lexicalResults = { hits: mockLexicalHits };

      const result = weightedMerge(vectorResults, lexicalResults);

      expect(result).toHaveLength(3);
      expect(result[0].id).toBe('doc2'); // Should be top due to presence in both
      expect(result[0].score).toBeGreaterThan(result[1].score);
    });

    it('should handle custom weights', () => {
      const vectorResults = { hits: mockVectorHits };
      const lexicalResults = { hits: mockLexicalHits };

      const result = weightedMerge(vectorResults, lexicalResults, {
        vectorWeight: 0.8,
        lexicalWeight: 0.2,
        maxResults: 2,
      });

      expect(result).toHaveLength(2);
    });

    it('should handle empty vector results', () => {
      const lexicalResults = { hits: mockLexicalHits };

      const result = weightedMerge(null, lexicalResults);

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('doc2'); // Highest lexical score
    });

    it('should handle empty lexical results', () => {
      const vectorResults = { hits: mockVectorHits };

      const result = weightedMerge(vectorResults, null);

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('doc1'); // Highest vector score
    });

    it('should handle both empty results', () => {
      const result = weightedMerge(null, null);
      expect(result).toEqual([]);
    });

    it('should preserve highlights from lexical search', () => {
      const vectorResults = { hits: [mockVectorHits[1]] }; // doc2
      const lexicalResults = { hits: [mockLexicalHits[0]] }; // doc2 with highlight

      const result = weightedMerge(vectorResults, lexicalResults);

      expect(result[0].hi).toEqual({ chunk: ['<em>highlighted</em> text'] });
    });

    it('should respect maxResults parameter', () => {
      const vectorResults = { hits: mockVectorHits };
      const lexicalResults = { hits: mockLexicalHits };

      const result = weightedMerge(vectorResults, lexicalResults, {
        maxResults: 1,
      });

      expect(result).toHaveLength(1);
    });
  });

  describe('hybridSearch', () => {
    const mockEmbedding = new Array(1536).fill(0.1);

    it('should perform hybrid search combining vector and lexical', async () => {
      const mockVectorResponse = { hits: [] };
      const mockLexicalResponse = { hits: [] };

      mockESClient.search
        .mockResolvedValueOnce({ hits: mockVectorResponse })
        .mockResolvedValueOnce({ hits: mockLexicalResponse });

      const result = await hybridSearch('test query', mockEmbedding, 10);

      expect(mockESClient.search).toHaveBeenCalledTimes(2);
      expect(result).toEqual([]);
    });

    it('should handle hybrid search with filters and options', async () => {
      const mockVectorResponse = { hits: [] };
      const mockLexicalResponse = { hits: [] };

      mockESClient.search
        .mockResolvedValueOnce({ hits: mockVectorResponse })
        .mockResolvedValueOnce({ hits: mockLexicalResponse });

      const filters: ESFilters = { type: 'artwork', lang: 'en' };
      const options = { vectorWeight: 0.6, lexicalWeight: 0.4 };

      await hybridSearch('art query', mockEmbedding, 15, filters, options);

      expect(mockESClient.search).toHaveBeenCalledTimes(2);
      // Both calls should use 15 * 2 = 30 for k
      expect(mockESClient.search).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({
          knn: expect.objectContaining({
            k: 30,
          }),
        })
      );
      expect(mockESClient.search).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          size: 30,
        })
      );
    });

    it('should handle errors in parallel searches', async () => {
      mockESClient.search
        .mockRejectedValueOnce(new Error('Vector search failed'))
        .mockRejectedValueOnce(new Error('Lexical search failed'));

      await expect(hybridSearch('test', mockEmbedding, 10)).rejects.toThrow();
    });
  });

  describe('refreshIndex', () => {
    it('should refresh the index', async () => {
      mockESClient.indices.refresh.mockResolvedValue({ _shards: {} });

      await refreshIndex();

      expect(mockESClient.indices.refresh).toHaveBeenCalledWith({
        index: ES_INDEX,
      });
    });
  });

  describe('forceRecreateIndex', () => {
    it('should force recreate index', async () => {
      mockESClient.indices.getAlias.mockResolvedValue({});
      mockESClient.indices.exists.mockResolvedValue(false);
      mockESClient.indices.create.mockResolvedValue({ acknowledged: true });

      await forceRecreateIndex(1536);

      expect(mockESClient.indices.create).toHaveBeenCalled();
    });
  });

  describe('error handling', () => {
    it('should handle Elasticsearch connection errors', async () => {
      mockESClient.search.mockRejectedValue(new Error('Connection timeout'));

      await expect(lexicalSearch('test', 10)).rejects.toThrow(
        '[ES:lexicalSearch] Connection timeout'
      );
    });

    it('should handle index creation errors', async () => {
      mockESClient.indices.exists.mockResolvedValue(false);
      mockESClient.indices.create.mockRejectedValue(new Error('Insufficient permissions'));

      await expect(ensureIndex(1536)).rejects.toThrow('[ES:createIndex] Insufficient permissions');
    });

    it('should handle bulk operation errors', async () => {
      mockESClient.bulk.mockRejectedValue(new Error('Cluster unavailable'));

      const docs = [
        {
          id: 'doc1',
          type: 'artwork' as const,
          sourceId: 123,
          lang: 'en' as const,
          chunk: 'Test',
          title: 'Test',
          section: 'overview' as const,
          tokens: 5,
          embedding: new Array(1536).fill(0.1),
          priority: 1,
        },
      ];

      await expect(bulkUpsert(docs)).rejects.toThrow('[ES:bulkUpsert] Cluster unavailable');
    });
  });

  describe('performance and optimization', () => {
    it('should handle large embedding dimensions efficiently', async () => {
      mockESClient.indices.exists.mockResolvedValue(false);
      mockESClient.indices.create.mockResolvedValue({ acknowledged: true });

      await ensureIndex(3072); // Large dimension size

      expect(mockESClient.indices.create).toHaveBeenCalledWith(
        expect.objectContaining({
          mappings: expect.objectContaining({
            properties: expect.objectContaining({
              embedding: expect.objectContaining({
                dims: 3072,
              }),
            }),
          }),
        })
      );
    });

    it('should batch large document uploads efficiently', async () => {
      const largeBatch = Array.from({ length: 2500 }, (_, i) => ({
        id: `doc${i}`,
        type: 'artwork' as const,
        sourceId: i,
        lang: 'en' as const,
        chunk: `Content ${i}`,
        title: `Title ${i}`,
        section: 'description' as const,
        tokens: 10,
        embedding: new Array(1536).fill(0.1),
        priority: 1,
      }));

      mockESClient.bulk.mockResolvedValue({
        errors: false,
        items: Array.from({ length: 1000 }, () => ({ index: { status: 201 } })),
      });

      mockESClient.indices.refresh.mockResolvedValue({ _shards: {} });

      const result = await bulkUpsert(largeBatch, true);

      expect(result.items).toBe(2500);
      expect(mockESClient.bulk).toHaveBeenCalledTimes(3); // 1000 + 1000 + 500
      expect(mockESClient.indices.refresh).toHaveBeenCalled();
    });
  });

  describe('deprecated functions', () => {
    it('should warn when using deprecated rrfMerge', () => {
      const result = rrfMerge(null, null, 10);

      expect(esLogger.warn).toHaveBeenCalledWith(
        'rrfMerge is deprecated, use weightedMerge instead'
      );
      expect(result).toEqual([]);
    });
  });
});
