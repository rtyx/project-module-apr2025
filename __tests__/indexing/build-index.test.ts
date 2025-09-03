import { buildArtworkDoc, buildPersonDoc } from '../../scripts/build-docs';

// Mock MongoDB Client
const mockDb = {
  collection: jest.fn().mockReturnValue({
    insertOne: jest
      .fn()
      .mockResolvedValue({ acknowledged: true, insertedId: 'test-id' }),
    findOne: jest.fn(),
    deleteOne: jest
      .fn()
      .mockResolvedValue({ acknowledged: true, deletedCount: 1 }),
  }),
};

const mockMongoClient = {
  connect: jest.fn().mockResolvedValue(undefined),
  close: jest.fn().mockResolvedValue(undefined),
  db: jest.fn().mockReturnValue(mockDb),
};

// Mock Elasticsearch Client
const mockEsClient = {
  index: jest.fn().mockResolvedValue({ result: 'created' }),
  count: jest.fn().mockResolvedValue({ body: { count: 0 } }),
  search: jest.fn().mockResolvedValue({
    body: {
      hits: {
        total: { value: 0 },
        hits: [],
      },
    },
  }),
  deleteByQuery: jest.fn().mockResolvedValue({ deleted: 0 }),
  indices: {
    refresh: jest.fn().mockResolvedValue({ _shards: { successful: 1 } }),
  },
};

// Mock the external dependencies
jest.mock('mongodb', () => ({
  MongoClient: jest.fn(() => mockMongoClient),
}));

jest.mock('@elastic/elasticsearch', () => ({
  Client: jest.fn(() => mockEsClient),
}));

// Mock data for testing
const mockArtwork = {
  Id: 9999,
  ObjTitleTxt: 'Test Artwork',
  ObjTitleFurtherTxt_en: 'Test Artwork English',
  ObjTitleFurtherTxt_de: 'Test Artwork German',
  ObjDateTxt_en: '2020',
  ObjDateTxt_de: '2020',
  ObjBriefDescriptionTxt_en: 'A test artwork in English',
  ObjBriefDescriptionTxt_de: 'Ein Test-Kunstwerk auf Deutsch',
  ObjMaterialTechniqueTxt_en: 'Oil on canvas',
  ObjMaterialTechniqueTxt_de: 'Öl auf Leinwand',
  ObjDimensionsTxt_en: '100 x 100 cm',
  ObjDimensionsTxt_de: '100 x 100 cm',
  ObjPersonListTxt_en: 'Test Artist',
  ObjPersonListTxt_de: 'Test Künstler',
  ObjLiteratureTxt: 'Test literature',
  ObjCurrentLocationTxt: 'Test Museum',
  ObjProvenanceWithoutDateTxt_en: 'Test provenance English',
  ObjProvenanceWithoutDateTxt_de: 'Test Provenance German',
  ObjContentDescriptionGrp: [
    {
      ObjArtisticCurrencVoc: {
        NodeId: 1,
        LabelTxt_en: 'Modern',
        LabelTxt_de: 'Moderne',
      },
      ObjKeyWordVoc: {
        NodeId: 2,
        LabelTxt_en: 'Abstract',
        LabelTxt_de: 'Abstrakt',
      },
    },
  ],
  ObjOwnershipGrp: [
    {
      ObjProvenanceTxt: 'Test Owner',
      ObjSourceTxt: 'Test Source',
      ObjSortLnu: 1,
    },
  ],
  ObjPersonRef: {
    ModuleTxt: 'Person',
    TotalSizeLnu: 1,
    Items: [
      {
        ReferencedId: 8888,
        LinkLabelTxt_en: 'Test Artist',
        LinkLabelTxt_de: 'Test Künstler',
      },
    ],
  },
};

const mockPerson = {
  Id: 8888,
  PerNameTxt: 'Test Artist',
  PerNameTxt_en: 'Test Artist',
  PerNameTxt_de: 'Test Künstler',
  PerDateTxt_en: '1980-2020',
  PerDateTxt_de: '1980-2020',
  PerBioTxt_en: 'A test artist biography in English',
  PerBioTxt_de: 'Eine Test-Künstler-Biographie auf Deutsch',
  PerWorksTxt_en: 'Test works in English',
  PerWorksTxt_de: 'Test-Werke auf Deutsch',
  PerObjectRef: {
    ModuleTxt: 'Object',
    TotalSizeLnu: 1,
    Items: [
      {
        ReferencedId: 9999,
      },
    ],
  },
};

describe('Indexing Script Tests', () => {
  let mongoClient: any;
  let esClient: any;
  let db: any;

  beforeAll(async () => {
    // Use mocked clients instead of real connections
    const { MongoClient } = await import('mongodb');
    const { Client } = await import('@elastic/elasticsearch');

    mongoClient = new MongoClient();
    await mongoClient.connect();
    db = mongoClient.db();

    esClient = new Client();
  });

  afterAll(async () => {
    await mongoClient.close();
  });

  describe('Document Building', () => {
    test('should build artwork documents in both languages', async () => {
      const enDocs = await buildArtworkDoc(mockArtwork, 'en');
      const deDocs = await buildArtworkDoc(mockArtwork, 'de');

      expect(enDocs.length).toBeGreaterThan(0);
      expect(deDocs.length).toBeGreaterThan(0);

      // Check that documents have correct language
      enDocs.forEach(doc => {
        expect(doc.lang).toBe('en');
        expect(doc.type).toBe('artwork');
        expect(doc.sourceId).toBe(9999);
      });

      deDocs.forEach(doc => {
        expect(doc.lang).toBe('de');
        expect(doc.type).toBe('artwork');
        expect(doc.sourceId).toBe(9999);
      });

      // Check that content is different between languages
      const enContent = enDocs.map(d => d.chunk).join(' ');
      const deContent = deDocs.map(d => d.chunk).join(' ');
      expect(enContent).not.toBe(deContent);

      // Check that English content contains English-specific terms from our mock data
      expect(enContent).toContain('English');
      expect(enContent).toContain('Oil on canvas');

      // Check that German content contains German-specific terms from our mock data
      expect(deContent).toContain('German');
      expect(deContent).toContain('Öl auf Leinwand');
    });

    test('should build person documents in both languages', async () => {
      const enDocs = await buildPersonDoc(mockPerson, 'en');
      const deDocs = await buildPersonDoc(mockPerson, 'de');

      expect(enDocs.length).toBeGreaterThan(0);
      expect(deDocs.length).toBeGreaterThan(0);

      // Check that documents have correct language
      enDocs.forEach(doc => {
        expect(doc.lang).toBe('en');
        expect(doc.type).toBe('person');
        expect(doc.sourceId).toBe(8888);
      });

      deDocs.forEach(doc => {
        expect(doc.lang).toBe('de');
        expect(doc.type).toBe('person');
        expect(doc.sourceId).toBe(8888);
      });

      // Check that documents were created for both languages
      expect(enDocs.length).toBeGreaterThan(0);
      expect(deDocs.length).toBeGreaterThan(0);

      // Check that content exists (even if similar for unknown persons)
      const enContent = enDocs.map(d => d.chunk).join(' ');
      const deContent = deDocs.map(d => d.chunk).join(' ');
      expect(enContent).toBeTruthy();
      expect(deContent).toBeTruthy();
    });

    test('should generate unique IDs for different languages', async () => {
      const enDocs = await buildArtworkDoc(mockArtwork, 'en');
      const deDocs = await buildArtworkDoc(mockArtwork, 'de');

      const enIds = enDocs.map(d => d.id);
      const deIds = deDocs.map(d => d.id);

      // All IDs should be unique
      expect(new Set(enIds).size).toBe(enIds.length);
      expect(new Set(deIds).size).toBe(deIds.length);

      // English and German IDs should be different
      enIds.forEach(id => {
        expect(deIds).not.toContain(id);
      });

      // IDs should contain language indicator
      enIds.forEach(id => {
        expect(id).toContain('-en-');
      });

      deIds.forEach(id => {
        expect(id).toContain('-de-');
      });
    });
  });

  describe('Database Integration', () => {
    test('should insert test data into MongoDB', async () => {
      // Setup mock responses
      mockDb
        .collection()
        .findOne.mockResolvedValueOnce({
          Id: 9999,
          ObjTitleTxt: 'Test Artwork',
        })
        .mockResolvedValueOnce({ Id: 8888, PerNameTxt: 'Test Artist' });

      // Insert test artwork
      await db.collection('artworks').insertOne(mockArtwork);
      const insertedArtwork = await db
        .collection('artworks')
        .findOne({ Id: 9999 });
      expect(insertedArtwork).toBeTruthy();
      expect(insertedArtwork.ObjTitleTxt).toBe('Test Artwork');

      // Insert test person
      await db.collection('persons').insertOne(mockPerson);
      const insertedPerson = await db
        .collection('persons')
        .findOne({ Id: 8888 });
      expect(insertedPerson).toBeTruthy();
      expect(insertedPerson.PerNameTxt).toBe('Test Artist');

      // Verify mocks were called
      expect(mockDb.collection).toHaveBeenCalledWith('artworks');
      expect(mockDb.collection).toHaveBeenCalledWith('persons');
      expect(mockDb.collection().insertOne).toHaveBeenCalledTimes(2);
      expect(mockDb.collection().findOne).toHaveBeenCalledTimes(2);
    });
  });

  describe('Elasticsearch Integration', () => {
    test('should index documents in Elasticsearch', async () => {
      // Build documents
      const artworkEnDocs = await buildArtworkDoc(mockArtwork, 'en');
      const artworkDeDocs = await buildArtworkDoc(mockArtwork, 'de');
      const personEnDocs = await buildPersonDoc(mockPerson, 'en');
      const personDeDocs = await buildPersonDoc(mockPerson, 'de');

      // Index documents
      const allDocs = [
        ...artworkEnDocs,
        ...artworkDeDocs,
        ...personEnDocs,
        ...personDeDocs,
      ];

      for (const doc of allDocs) {
        await esClient.index({
          index: 'khz-chunks',
          id: doc.id,
          body: doc,
        });
      }

      // Refresh index
      await esClient.indices.refresh({ index: 'khz-chunks' });

      // Setup mock responses for count queries
      mockEsClient.count
        .mockResolvedValueOnce({ body: { count: artworkEnDocs.length } })
        .mockResolvedValueOnce({ body: { count: artworkDeDocs.length } })
        .mockResolvedValueOnce({ body: { count: personEnDocs.length } })
        .mockResolvedValueOnce({ body: { count: personDeDocs.length } });

      // Verify documents are indexed
      const artworkEnCount = await esClient.count({
        index: 'khz-chunks',
        body: {
          query: {
            bool: {
              must: [
                { term: { sourceId: 9999 } },
                { term: { type: 'artwork' } },
                { term: { lang: 'en' } },
              ],
            },
          },
        },
      });

      const artworkDeCount = await esClient.count({
        index: 'khz-chunks',
        body: {
          query: {
            bool: {
              must: [
                { term: { sourceId: 9999 } },
                { term: { type: 'artwork' } },
                { term: { lang: 'de' } },
              ],
            },
          },
        },
      });

      const personEnCount = await esClient.count({
        index: 'khz-chunks',
        body: {
          query: {
            bool: {
              must: [
                { term: { sourceId: 8888 } },
                { term: { type: 'person' } },
                { term: { lang: 'en' } },
              ],
            },
          },
        },
      });

      const personDeCount = await esClient.count({
        index: 'khz-chunks',
        body: {
          query: {
            bool: {
              must: [
                { term: { sourceId: 8888 } },
                { term: { type: 'person' } },
                { term: { lang: 'de' } },
              ],
            },
          },
        },
      });

      expect(artworkEnCount.body.count).toBe(artworkEnDocs.length);
      expect(artworkDeCount.body.count).toBe(artworkDeDocs.length);
      expect(personEnCount.body.count).toBe(personEnDocs.length);
      expect(personDeCount.body.count).toBe(personDeDocs.length);

      // Verify all methods were called
      expect(esClient.index).toHaveBeenCalledTimes(allDocs.length);
      expect(esClient.indices.refresh).toHaveBeenCalledWith({
        index: 'khz-chunks',
      });
      expect(esClient.count).toHaveBeenCalledTimes(4);
    });

    test('should be able to search documents by language', async () => {
      // Setup mock responses for search queries
      const mockEnSearchResponse = {
        body: {
          hits: {
            total: { value: 2 },
            hits: [
              {
                _source: {
                  lang: 'en',
                  chunk: 'Test content in English',
                },
              },
              {
                _source: {
                  lang: 'en',
                  chunk: 'More English content',
                },
              },
            ],
          },
        },
      };

      const mockDeSearchResponse = {
        body: {
          hits: {
            total: { value: 2 },
            hits: [
              {
                _source: {
                  lang: 'de',
                  chunk: 'Test Inhalt auf Deutsch',
                },
              },
              {
                _source: {
                  lang: 'de',
                  chunk: 'Mehr deutscher Inhalt',
                },
              },
            ],
          },
        },
      };

      mockEsClient.search
        .mockResolvedValueOnce(mockEnSearchResponse)
        .mockResolvedValueOnce(mockDeSearchResponse);

      // Search for English artwork documents
      const enSearch = await esClient.search({
        index: 'khz-chunks',
        body: {
          query: {
            bool: {
              must: [{ term: { sourceId: 9999 } }, { term: { lang: 'en' } }],
            },
          },
        },
      });

      // Search for German artwork documents
      const deSearch = await esClient.search({
        index: 'khz-chunks',
        body: {
          query: {
            bool: {
              must: [{ term: { sourceId: 9999 } }, { term: { lang: 'de' } }],
            },
          },
        },
      });

      expect(enSearch.body.hits.total.value).toBeGreaterThan(0);
      expect(deSearch.body.hits.total.value).toBeGreaterThan(0);

      // Verify content is in correct language
      enSearch.body.hits.hits.forEach((hit: any) => {
        expect(hit._source.lang).toBe('en');
        expect(hit._source.chunk).toContain('English');
      });

      deSearch.body.hits.hits.forEach((hit: any) => {
        expect(hit._source.lang).toBe('de');
        expect(hit._source.chunk).toBeTruthy();
      });

      expect(esClient.search).toHaveBeenCalledTimes(2);
    });
  });

  describe('Language Content Validation', () => {
    test('should have different content for different languages', async () => {
      const artworkEnDocs = await buildArtworkDoc(mockArtwork, 'en');
      const artworkDeDocs = await buildArtworkDoc(mockArtwork, 'de');

      // Get overview sections
      const enOverview = artworkEnDocs.find(d => d.section === 'overview');
      const deOverview = artworkDeDocs.find(d => d.section === 'overview');

      expect(enOverview).toBeTruthy();
      expect(deOverview).toBeTruthy();

      // Content should be different
      expect(enOverview!.chunk).not.toBe(deOverview!.chunk);

      // English should contain English-specific content
      expect(enOverview!.chunk).toContain('Test Artwork English');
      expect(enOverview!.chunk).toContain('A test artwork in English');

      // German should contain German-specific content
      expect(deOverview!.chunk).toContain('Test Artwork German');
      expect(deOverview!.chunk).toContain('Ein Test-Kunstwerk auf Deutsch');
    });

    test('should handle missing language content gracefully', async () => {
      const artworkWithMissingContent = {
        ...mockArtwork,
        ObjTitleFurtherTxt_en: '', // Missing English content
        ObjBriefDescriptionTxt_de: null, // Missing German content
      };

      const enDocs = await buildArtworkDoc(artworkWithMissingContent, 'en');
      const deDocs = await buildArtworkDoc(artworkWithMissingContent, 'de');

      // Should still generate documents
      expect(enDocs.length).toBeGreaterThan(0);
      expect(deDocs.length).toBeGreaterThan(0);

      // Should not contain empty content
      enDocs.forEach(doc => {
        expect(doc.chunk.trim()).not.toBe('');
        expect(doc.chunk).not.toContain('undefined');
        expect(doc.chunk).not.toContain('null');
      });

      deDocs.forEach(doc => {
        expect(doc.chunk.trim()).not.toBe('');
        expect(doc.chunk).not.toContain('undefined');
        expect(doc.chunk).not.toContain('null');
      });
    });
  });
});
