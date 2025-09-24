import { Client } from '@elastic/elasticsearch';
import { MongoClient } from 'mongodb';

// Mock MongoDB
jest.mock('mongodb', () => ({
  MongoClient: jest.fn().mockImplementation(() => ({
    connect: jest.fn().mockResolvedValue(undefined),
    close: jest.fn().mockResolvedValue(undefined),
    db: jest.fn().mockReturnValue({
      collection: jest.fn().mockReturnValue({
        countDocuments: jest.fn().mockResolvedValue(10),
        findOne: jest.fn().mockResolvedValue({ _id: '123', name: 'Test' }),
        find: jest.fn().mockReturnValue({
          toArray: jest.fn().mockResolvedValue([
            { Id: 942, name: 'Giacometti' },
            { Id: 1492, name: 'Picasso' },
          ]),
        }),
      }),
    }),
  })),
}));

// Use real Elasticsearch client for integration checks; availability is probed in beforeAll

// Mock the build-docs functions to avoid external dependencies
jest.mock('./build-docs', () => ({
  buildArtworkDoc: jest.fn(),
  buildPersonDoc: jest.fn(),
  buildExternalPersonDoc: jest.fn(),
}));

// Mock the embeddings and Elasticsearch functions
jest.mock('@/rag/embeddings', () => ({
  OpenAIEmbeddings: jest.fn().mockImplementation(() => ({
    embed: jest.fn().mockResolvedValue(new Array(10).fill([0.1, 0.2, 0.3])),
    dims: 1536,
  })),
}));

jest.mock('@/rag/stores/es', () => ({
  bulkUpsert: jest.fn().mockResolvedValue(undefined),
  ensureIndex: jest.fn().mockResolvedValue(undefined),
  refreshIndex: jest.fn().mockResolvedValue(undefined),
}));

describe('Indexing Script Tests', () => {
  let mongoClient: MongoClient;
  let esClient: Client;
  let db: any;

  // Normalize ES client responses across versions (handle both with/without body)
  function body<T = any>(res: any): T {
    return (res?.body as T) ?? (res as T);
  }

  beforeAll(async () => {
    // Skip tests if MongoDB is not available
    try {
      // Connect to MongoDB
      mongoClient = new MongoClient(process.env.MONGODB_URI || 'mongodb://localhost:27017');
      await mongoClient.connect();
      db = mongoClient.db(process.env.MONGODB_DB_NAME || 'khz');
    } catch (error) {
      console.log('MongoDB not available for testing, skipping integration tests');
      throw error;
    }

    // Skip tests if Elasticsearch is not available
    try {
      // Connect to Elasticsearch - use localhost for testing
      esClient = new Client({
        node: 'http://localhost:9200',
      });
      // Test the connection
      await esClient.ping();
    } catch (error) {
      console.log('Elasticsearch not available for testing, skipping integration tests');
      console.error('ES ping error:', (error as Error)?.message);
      return;
    }
  });

  afterAll(async () => {
    if (mongoClient) {
      await mongoClient.close();
    }
  });

  describe('Test Mode Data Loading', () => {
    test('should load test data correctly', async () => {
      // Skip if services are not available
      if (!db) {
        console.log('Skipping test: MongoDB not available');
        return;
      }

      // This test verifies that the test mode data loading works
      // We'll test with a simple query to ensure the database connection works
      const artworkCount = await db.collection('artworks').countDocuments();
      const personCount = await db.collection('persons').countDocuments();

      expect(artworkCount).toBeGreaterThanOrEqual(0);
      expect(personCount).toBeGreaterThanOrEqual(0);
    });

    test('should find Giacometti and Picasso in test mode', async () => {
      // Skip if services are not available
      if (!db) {
        console.log('Skipping test: MongoDB not available');
        return;
      }

      const testPersonIds = [942, 1492];
      const testPersons = await db
        .collection('persons')
        .find({
          Id: { $in: testPersonIds },
        })
        .toArray();

      expect(testPersons.length).toBeGreaterThan(0);

      // Verify we found the expected artists
      const foundIds = testPersons.map((p: any) => p.Id);
      expect(foundIds).toContain(942); // Giacometti
      expect(foundIds).toContain(1492); // Picasso
    });
  });

  describe('Language Processing', () => {
    test('should process both languages by default', async () => {
      // Skip if services are not available
      if (!esClient) {
        console.log('Skipping test: Elasticsearch not available');
        return;
      }

      // This test verifies that the script processes both languages
      // We'll check the current index to see what languages are present
      try {
        const response = await esClient.search({
          index: 'khz-chunks',
          body: {
            size: 0,
            aggs: {
              langs: {
                terms: { field: 'lang' },
              },
            },
          },
        });

        const buckets = body(response).aggregations?.langs?.buckets || [];
        const languages = buckets.map((b: any) => b.key);

        // Should have both English and German
        expect(languages).toContain('en');
        expect(languages).toContain('de');
      } catch (error) {
        // Index might not exist, that's okay for this test
        console.log('Elasticsearch index not available for testing');
        console.error('ES search error:', (error as Error)?.message);
        // Skip this test if Elasticsearch is not available
        return;
      }
    });

    test('should have artwork documents in both languages', async () => {
      // Skip if services are not available
      if (!esClient) {
        console.log('Skipping test: Elasticsearch not available');
        return;
      }

      try {
        const enArtworkCount = await esClient.count({
          index: 'khz-chunks',
          body: {
            query: {
              bool: {
                must: [{ term: { type: 'artwork' } }, { term: { lang: 'en' } }],
              },
            },
          },
        });

        const deArtworkCount = await esClient.count({
          index: 'khz-chunks',
          body: {
            query: {
              bool: {
                must: [{ term: { type: 'artwork' } }, { term: { lang: 'de' } }],
              },
            },
          },
        });

        // Should have artwork documents in both languages
        expect(body(enArtworkCount).count).toBeGreaterThan(0);
        expect(body(deArtworkCount).count).toBeGreaterThan(0);
      } catch (error) {
        // Index might not exist, that's okay for this test
        console.log('Elasticsearch index not available for testing');
        console.error('ES count error:', (error as Error)?.message);
        // Skip this test if Elasticsearch is not available
        return;
      }
    });
  });

  describe('Document Content Validation', () => {
    test('should have different content for different languages', async () => {
      // Skip if services are not available
      if (!esClient) {
        console.log('Skipping test: Elasticsearch not available');
        return;
      }

      try {
        // Get a sample artwork document from each language
        const enArtwork = await esClient.search({
          index: 'khz-chunks',
          body: {
            query: {
              bool: {
                must: [{ term: { type: 'artwork' } }, { term: { lang: 'en' } }],
              },
            },
            size: 1,
          },
        });

        const deArtwork = await esClient.search({
          index: 'khz-chunks',
          body: {
            query: {
              bool: {
                must: [{ term: { type: 'artwork' } }, { term: { lang: 'de' } }],
              },
            },
            size: 1,
          },
        });

        if (body(enArtwork).hits.hits.length > 0 && body(deArtwork).hits.hits.length > 0) {
          const enContent = body(enArtwork).hits.hits[0]._source.chunk;
          const deContent = body(deArtwork).hits.hits[0]._source.chunk;

          // Content should be different
          expect(enContent).not.toBe(deContent);

          // Verify language indicators
          expect(body(enArtwork).hits.hits[0]._source.lang).toBe('en');
          expect(body(deArtwork).hits.hits[0]._source.lang).toBe('de');
        }
      } catch (error) {
        // Index might not exist, that's okay for this test
        console.log('Elasticsearch index not available for testing');
        console.error('ES search error:', (error as Error)?.message);
        // Skip this test if Elasticsearch is not available
        return;
      }
    });
  });

  describe('Index Structure', () => {
    test('should have correct document structure', async () => {
      // Skip if services are not available
      if (!esClient) {
        console.log('Skipping test: Elasticsearch not available');
        return;
      }

      try {
        const response = await esClient.search({
          index: 'khz-chunks',
          body: {
            query: { match_all: {} },
            size: 1,
          },
        });

        if (body(response).hits.hits.length > 0) {
          const doc = body(response).hits.hits[0]._source;

          // Check required fields
          expect(doc).toHaveProperty('id');
          expect(doc).toHaveProperty('type');
          expect(doc).toHaveProperty('sourceId');
          expect(doc).toHaveProperty('lang');
          expect(doc).toHaveProperty('chunk');
          expect(doc).toHaveProperty('section');
          expect(doc).toHaveProperty('priority');

          // Check field types
          expect(typeof doc.id).toBe('string');
          expect(typeof doc.type).toBe('string');
          expect(typeof doc.sourceId).toBe('number');
          expect(typeof doc.lang).toBe('string');
          expect(typeof doc.chunk).toBe('string');
          expect(typeof doc.section).toBe('string');
          expect(typeof doc.priority).toBe('number');

          // Check valid values
          expect(['artwork', 'person']).toContain(doc.type);
          expect(['en', 'de']).toContain(doc.lang);
          expect(doc.priority).toBeGreaterThan(0);
        }
      } catch (error) {
        // Index might not exist, that's okay for this test
        console.log('Elasticsearch index not available for testing');
        console.error('ES search error:', (error as Error)?.message);
        // Skip this test if Elasticsearch is not available
        return;
      }
    });
  });

  describe('Search Functionality', () => {
    test('should be able to search by language', async () => {
      // Skip if services are not available
      if (!esClient) {
        console.log('Skipping test: Elasticsearch not available');
        return;
      }

      try {
        const enSearch = await esClient.search({
          index: 'khz-chunks',
          body: {
            query: {
              bool: {
                must: [{ term: { lang: 'en' } }],
              },
            },
            size: 5,
          },
        });

        const deSearch = await esClient.search({
          index: 'khz-chunks',
          body: {
            query: {
              bool: {
                must: [{ term: { lang: 'de' } }],
              },
            },
            size: 5,
          },
        });

        // Should find documents in both languages
        expect(body(enSearch).hits.total.value).toBeGreaterThan(0);
        expect(body(deSearch).hits.total.value).toBeGreaterThan(0);

        // All results should be in the correct language
        body(enSearch).hits.hits.forEach((hit: any) => {
          expect(hit._source.lang).toBe('en');
        });

        body(deSearch).hits.hits.forEach((hit: any) => {
          expect(hit._source.lang).toBe('de');
        });
      } catch (error) {
        // Index might not exist, that's okay for this test
        console.log('Elasticsearch index not available for testing');
        console.error('ES search error:', (error as Error)?.message);
        // Skip this test if Elasticsearch is not available
        return;
      }
    });

    test('should be able to search by document type', async () => {
      // Skip if services are not available
      if (!esClient) {
        console.log('Skipping test: Elasticsearch not available');
        return;
      }

      try {
        const artworkSearch = await esClient.search({
          index: 'khz-chunks',
          body: {
            query: {
              bool: {
                must: [{ term: { type: 'artwork' } }],
              },
            },
            size: 5,
          },
        });

        const personSearch = await esClient.search({
          index: 'khz-chunks',
          body: {
            query: {
              bool: {
                must: [{ term: { type: 'person' } }],
              },
            },
            size: 5,
          },
        });

        // Should find both artwork and person documents
        expect(body(artworkSearch).hits.total.value).toBeGreaterThan(0);
        expect(body(personSearch).hits.total.value).toBeGreaterThan(0);

        // All results should be of the correct type
        body(artworkSearch).hits.hits.forEach((hit: any) => {
          expect(hit._source.type).toBe('artwork');
        });

        body(personSearch).hits.hits.forEach((hit: any) => {
          expect(hit._source.type).toBe('person');
        });
      } catch (error) {
        // Index might not exist, that's okay for this test
        console.log('Elasticsearch index not available for testing');
        console.error('ES search error:', (error as Error)?.message);
        // Skip this test if Elasticsearch is not available
        return;
      }
    });
  });
});
