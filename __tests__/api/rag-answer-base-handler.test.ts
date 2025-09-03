import {
  createArtworkContext,
  createPersonContext,
  handleRAGRequest,
  type ArtworkContext,
  type PersonContext,
} from '@/app/api/[lang]/rag/answer/base-handler';
import { NextRequest } from 'next/server';

jest.mock('@/app/lib/logger', () => ({
  apiLogger: {
    info: jest.fn(),
  },
}));

jest.mock('@/mongodb/config', () => ({
  getCollection: jest.fn(),
}));

jest.mock('@/src/rag', () => ({
  answerRag: jest.fn(),
  rewriteQuery: jest.fn(),
}));

jest.mock('@/app/api/[lang]/rag/answer/shared', () => ({
  classifyQuery: jest.fn(),
  handleNonRAGQuery: jest.fn(),
}));

jest.mock('@/app/lib/mappers/artwork-mapper', () => ({
  transformArtwork: jest.fn(),
}));

jest.mock('@/app/lib/mappers/person-mapper', () => ({
  transformPerson: jest.fn(),
}));

const mockGetCollection = require('@/mongodb/config')
  .getCollection as jest.MockedFunction<any>;
const mockAnswerRag = require('@/src/rag')
  .answerRag as jest.MockedFunction<any>;
const mockRewriteQuery = require('@/src/rag')
  .rewriteQuery as jest.MockedFunction<any>;
const mockClassifyQuery = require('@/app/api/[lang]/rag/answer/shared')
  .classifyQuery as jest.MockedFunction<any>;
const mockHandleNonRAGQuery = require('@/app/api/[lang]/rag/answer/shared')
  .handleNonRAGQuery as jest.MockedFunction<any>;
const mockTransformArtwork = require('@/app/lib/mappers/artwork-mapper')
  .transformArtwork as jest.MockedFunction<any>;
const mockTransformPerson = require('@/app/lib/mappers/person-mapper')
  .transformPerson as jest.MockedFunction<any>;

describe('RAG Answer Base Handler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('handleRAGRequest', () => {
    const mockArtworkContext: ArtworkContext = {
      type: 'artwork',
      id: 123,
      lang: 'en',
      history: [],
      artwork: {
        title: 'Test Artwork',
        personListLabel: 'Test Artist',
        onView: true,
        dimensions: '100 x 200 cm',
        multimediaMainImageRef: { items: [{}] },
      },
      personIds: [456],
    };

    const mockPersonContext: PersonContext = {
      type: 'person',
      id: 456,
      lang: 'en',
      history: [],
      person: {
        name: 'Test Artist',
        dates: '1881-1973',
        gndLink: 'http://gnd.link',
      },
    };

    it('should return error for empty query', async () => {
      const mockRequest = new NextRequest(
        'http://localhost:3000/api/en/rag/answer',
        {
          method: 'POST',
          body: JSON.stringify({ q: '' }),
        }
      );

      const response = await handleRAGRequest(mockRequest, mockArtworkContext);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Empty query' });
    });

    it('should return error for whitespace-only query', async () => {
      const mockRequest = new NextRequest(
        'http://localhost:3000/api/en/rag/answer',
        {
          method: 'POST',
          body: JSON.stringify({ q: '   ' }),
        }
      );

      const response = await handleRAGRequest(mockRequest, mockArtworkContext);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Empty query' });
    });

    it('should handle non-RAG queries using handleNonRAGQuery', async () => {
      mockClassifyQuery.mockResolvedValue('greeting');
      mockHandleNonRAGQuery.mockResolvedValue({
        answer: 'Hello! How can I help?',
        citations: [],
        used: {
          lang: 'en',
          k: 0,
          ctxBudget: 0,
          recall: 0,
          model: 'greeting-handler',
        },
      });

      const mockRequest = new NextRequest(
        'http://localhost:3000/api/en/rag/answer',
        {
          method: 'POST',
          body: JSON.stringify({ q: 'Hello', lang: 'en' }),
        }
      );

      const response = await handleRAGRequest(mockRequest, mockArtworkContext);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.answer).toBe('Hello! How can I help?');
      expect(mockClassifyQuery).toHaveBeenCalledWith(
        'Hello',
        'en',
        [],
        'artwork'
      );
      expect(mockHandleNonRAGQuery).toHaveBeenCalledWith(
        'Hello',
        'greeting',
        'en',
        'artwork'
      );
    });

    it('should handle artwork-specific RAG queries', async () => {
      mockClassifyQuery.mockResolvedValue('artwork_specific');
      mockRewriteQuery.mockResolvedValue('What is this artwork about?');
      mockAnswerRag.mockResolvedValue({
        answer: 'This artwork depicts...',
        citations: [
          { n: 1, id: 'test', type: 'artwork', sourceId: 123, lang: 'en' },
        ],
        used: {
          lang: 'en',
          k: 16,
          ctxBudget: 4000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      });

      const mockRequest = new NextRequest(
        'http://localhost:3000/api/en/rag/answer',
        {
          method: 'POST',
          body: JSON.stringify({
            q: 'What is this artwork?',
            lang: 'en',
            k: 16,
            maxContextTokens: 4000,
          }),
        }
      );

      const response = await handleRAGRequest(mockRequest, mockArtworkContext);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.answer).toBe('This artwork depicts...');
      expect(mockRewriteQuery).toHaveBeenCalledWith(
        'What is this artwork?',
        [],
        {
          artworkId: 123,
          title: 'Test Artwork',
          artist: 'Test Artist',
          lang: 'en',
        }
      );
      expect(mockAnswerRag).toHaveBeenCalledWith({
        q: 'What is this artwork about?',
        lang: 'en',
        k: 16,
        maxContextTokens: 4000,
        filters: {
          lang: 'en',
          type: ['artwork', 'person', 'external'],
        },
        pinned: [],
        history: [],
        metaNote: '',
        currentArtwork: {
          id: 123,
          title: 'Test Artwork',
          artist: 'Test Artist',
          metadata:
            'Meta:\nOn view: Yes\nDimensions: 100 x 200 cm\nImage available online: Yes\n\n',
        },
      });
    });

    it('should handle person-specific RAG queries', async () => {
      mockClassifyQuery.mockResolvedValue('person_specific');
      mockRewriteQuery.mockResolvedValue('Tell me about this artist');
      mockAnswerRag.mockResolvedValue({
        answer: 'This artist was known for...',
        citations: [
          { n: 1, id: 'test', type: 'person', sourceId: 456, lang: 'en' },
        ],
        used: {
          lang: 'en',
          k: 16,
          ctxBudget: 4000,
          recall: 20,
          model: 'gpt-4o-mini',
        },
      });

      const mockRequest = new NextRequest(
        'http://localhost:3000/api/en/rag/answer',
        {
          method: 'POST',
          body: JSON.stringify({
            q: 'Who is this artist?',
            lang: 'en',
          }),
        }
      );

      const response = await handleRAGRequest(mockRequest, mockPersonContext);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.answer).toBe('This artist was known for...');
      expect(mockRewriteQuery).toHaveBeenCalledWith('Who is this artist?', [], {
        personId: 456,
        name: 'Test Artist',
        dates: '1881-1973',
        lang: 'en',
      });
      expect(mockAnswerRag).toHaveBeenCalledWith({
        q: 'Tell me about this artist',
        lang: 'en',
        k: undefined,
        maxContextTokens: undefined,
        filters: {
          lang: 'en',
          type: ['person', 'artwork', 'external'],
        },
        pinned: [],
        history: [],
        metaNote: '',
        currentPerson: {
          id: 456,
          name: 'Test Artist',
          dates: '1881-1973',
          metadata: 'GND Link: Available\n',
        },
      });
    });

    it('should handle artwork metadata correctly when onView is false', async () => {
      mockClassifyQuery.mockResolvedValue('artwork_specific');
      mockRewriteQuery.mockResolvedValue('What is this artwork about?');
      mockAnswerRag.mockResolvedValue({
        answer: 'Test',
        citations: [],
        used: {},
      });

      const artworkContextOffView = {
        ...mockArtworkContext,
        artwork: {
          ...mockArtworkContext.artwork,
          onView: false,
          multimediaMainImageRef: null, // No image
        },
      };

      const mockRequest = new NextRequest(
        'http://localhost:3000/api/en/rag/answer',
        {
          method: 'POST',
          body: JSON.stringify({ q: 'What is this?', lang: 'en' }),
        }
      );

      await handleRAGRequest(mockRequest, artworkContextOffView);

      expect(mockAnswerRag).toHaveBeenCalledWith(
        expect.objectContaining({
          currentArtwork: expect.objectContaining({
            metadata: 'Meta:\nOn view: No\nDimensions: 100 x 200 cm\n\n',
          }),
        })
      );
    });

    it('should handle German language correctly', async () => {
      mockClassifyQuery.mockResolvedValue('artwork_specific');
      mockRewriteQuery.mockResolvedValue('Was ist dieses Kunstwerk?');
      mockAnswerRag.mockResolvedValue({
        answer: 'Dieses Kunstwerk...',
        citations: [],
        used: {},
      });

      const germanArtworkContext = {
        ...mockArtworkContext,
        lang: 'de' as const,
      };

      const mockRequest = new NextRequest(
        'http://localhost:3000/api/de/rag/answer',
        {
          method: 'POST',
          body: JSON.stringify({ q: 'Was ist das?', lang: 'de' }),
        }
      );

      await handleRAGRequest(mockRequest, germanArtworkContext);

      expect(mockAnswerRag).toHaveBeenCalledWith(
        expect.objectContaining({
          lang: 'de',
          currentArtwork: expect.objectContaining({
            metadata:
              'Meta:\nAusgestellt: Ja\nMasse: 100 x 200 cm\nBild online verfügbar: Ja\n\n',
          }),
        })
      );
    });

    it('should handle invalid JSON request', async () => {
      const mockRequest = new NextRequest(
        'http://localhost:3000/api/en/rag/answer',
        {
          method: 'POST',
          body: 'invalid json',
        }
      );

      const response = await handleRAGRequest(mockRequest, mockArtworkContext);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Empty query' });
    });

    it('should handle errors from answerRag', async () => {
      mockClassifyQuery.mockResolvedValue('artwork_specific');
      mockRewriteQuery.mockResolvedValue('What is this artwork about?');
      mockAnswerRag.mockRejectedValue(new Error('RAG service failed'));

      const mockRequest = new NextRequest(
        'http://localhost:3000/api/en/rag/answer',
        {
          method: 'POST',
          body: JSON.stringify({ q: 'What is this?', lang: 'en' }),
        }
      );

      const response = await handleRAGRequest(mockRequest, mockArtworkContext);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'RAG service failed' });
    });

    it('should handle undefined numeric parameters', async () => {
      mockClassifyQuery.mockResolvedValue('artwork_specific');
      mockRewriteQuery.mockResolvedValue('What is this artwork about?');
      mockAnswerRag.mockResolvedValue({
        answer: 'Test',
        citations: [],
        used: {},
      });

      const mockRequest = new NextRequest(
        'http://localhost:3000/api/en/rag/answer',
        {
          method: 'POST',
          body: JSON.stringify({
            q: 'What is this?',
            lang: 'en',
            k: 'invalid',
            maxContextTokens: 'also-invalid',
          }),
        }
      );

      await handleRAGRequest(mockRequest, mockArtworkContext);

      expect(mockAnswerRag).toHaveBeenCalledWith(
        expect.objectContaining({
          k: undefined,
          maxContextTokens: undefined,
        })
      );
    });

    it('should pass history correctly', async () => {
      mockClassifyQuery.mockResolvedValue('artwork_specific');
      mockRewriteQuery.mockResolvedValue('What is this artwork about?');
      mockAnswerRag.mockResolvedValue({
        answer: 'Test',
        citations: [],
        used: {},
      });

      const history = [
        { role: 'user' as const, content: 'Hello' },
        { role: 'assistant' as const, content: 'Hi there!' },
      ];

      const mockRequest = new NextRequest(
        'http://localhost:3000/api/en/rag/answer',
        {
          method: 'POST',
          body: JSON.stringify({
            q: 'What is this?',
            lang: 'en',
            history,
          }),
        }
      );

      await handleRAGRequest(mockRequest, mockArtworkContext);

      expect(mockClassifyQuery).toHaveBeenCalledWith(
        'What is this?',
        'en',
        history,
        'artwork'
      );
      expect(mockAnswerRag).toHaveBeenCalledWith(
        expect.objectContaining({
          history,
        })
      );
    });
  });

  describe('createArtworkContext', () => {
    it('should create artwork context successfully', async () => {
      const mockRawData = {
        Id: 123,
        _id: { toString: () => 'mock-object-id' },
        ObjPersonRef: {
          Items: [{ ReferencedId: 456 }, { ReferencedId: 789 }],
        },
      };

      const mockTransformedArtwork = {
        id: 123,
        onView: true,
        title: 'Test Artwork',
        titleFurther: 'Test Artwork Further',
        titleDate: 'Test Artwork, 1901',
        date: '1901',
        dateSort: '1901',
        personSort: 'Test Artist',
        briefDescription: null,
        briefDescriptionSource: null,
        materialTechnique: 'Oil on canvas',
        dimensions: '66 x 75 cm',
        creditline: 'Test Creditline',
        inscription: 'Test Inscription',
        inscriptionsMarks: 'Test Marks',
        editionNumber: null,
        edition: null,
        objectNumber: 'BU/0178',
        acquisitionYear: '2021',
        literature: 'Test Literature',
        currentLocationLabel: 'Test Location',
        currentLocation: {
          location: 'Test Location',
          room: undefined,
          text: 'Test Location Text',
        },
        recentAcquisition: false,
        personListLabel: 'Test Artist',
        personList: 'Test Artist (1900-1980)',
        personMasonry: 'Test Artist',
        multiplePersons: false,
        duration: null,
        objectWorksCount: 'Test Works Count',
        personWorksCount: 'Test Person Works Count',
        provenanceWithoutDate: 'Test Provenance',
        aboutProvenance: null,
        provenanceCategory: null,
        provenancePlaceholder: null,
        provenanceInternetPublic: true,
        provenanceLit: undefined,
        encodedId: 'TestEncodedId',
        otherNumber: null,
        bernerAmpel: null,
        locationCount: 0,
        lastModified: undefined,
        multimediaRef: {
          module: 'Multimedia',
          totalSizeLnu: 0,
          items: [],
        },
        multimediaMainImageRef: {
          module: 'Multimedia',
          totalSizeLnu: 0,
          items: [],
        },
        personRef: {
          module: 'Person',
          totalSizeLnu: 0,
          items: [
            {
              perDate: '',
              linkLabel: '',
              referencedId: 456,
              sort: null,
            },
            {
              perDate: '',
              linkLabel: '',
              referencedId: 789,
              sort: null,
            },
          ],
        },
        personMultipleRef: {
          module: 'Person',
          totalSizeLnu: 0,
          items: [],
        },
        objectARef: {
          module: 'Object',
          totalSizeLnu: 0,
          items: [],
        },
        objectAMulRef: [],
        objectBRef: {
          module: 'Object',
          totalSizeLnu: 0,
          items: [],
        },
        objectBMulRef: [],
        objectGroupRef: {
          module: 'ObjectGroup',
          totalSizeLnu: 0,
          items: [],
        },
        onlineCollectionRef: {
          module: 'OnlineCollection',
          totalSizeLnu: 0,
          items: [],
        },
        ownership: [],
        ownershipStatus: [],
        contentDescription: [],
        inventoryNumber: undefined,
        personSort: '',
        personWorksCount: '',
      };

      const mockCollection = {
        findOne: jest.fn().mockResolvedValue(mockRawData),
      };

      mockGetCollection.mockResolvedValue(mockCollection);
      mockTransformArtwork.mockReturnValue(mockTransformedArtwork);

      const result = await createArtworkContext('123', 'en');

      expect(result).toEqual({
        type: 'artwork',
        id: 123,
        lang: 'en',
        history: [],
        artwork: mockTransformedArtwork,
        personIds: [456, 789],
      });

      expect(mockGetCollection).toHaveBeenCalledWith('artworks');
      expect(mockCollection.findOne).toHaveBeenCalledWith({ Id: 123 });
    });

    it('should throw error when artwork not found', async () => {
      const mockCollection = {
        findOne: jest.fn().mockResolvedValue(null),
      };

      mockGetCollection.mockResolvedValue(mockCollection);

      await expect(createArtworkContext('999')).rejects.toThrow(
        'Artwork not found'
      );
    });

    it('should handle artwork with no person references', async () => {
      const mockRawData = {
        Id: 123,
        _id: { toString: () => 'mock-object-id' },
        ObjPersonRef: null,
      };

      const mockTransformedArtwork = {
        title: 'Test Artwork',
      };

      const mockCollection = {
        findOne: jest.fn().mockResolvedValue(mockRawData),
      };

      mockGetCollection.mockResolvedValue(mockCollection);

      jest.doMock(
        '@/app/lib/mappers/artwork-mapper',
        () => ({
          transformArtwork: jest.fn().mockReturnValue(mockTransformedArtwork),
        }),
        { virtual: true }
      );

      const result = await createArtworkContext('123');

      expect(result.personIds).toEqual([]);
    });
  });

  describe('createPersonContext', () => {
    it('should create person context successfully', async () => {
      const mockRawData = {
        Id: 456,
        name: 'Test Artist',
        dates: '1881-1973',
      };

      const mockTransformedPerson = {
        id: 456,
        lastModified: undefined,
        name: 'Test Artist',
        nameSort: 'Test Artist',
        firstName: undefined,
        lastName: undefined,
        dates: '1881-1973',
        birthYear: undefined,
        deathYear: undefined,
        birthDate: undefined,
        deathDate: undefined,
        birthPlace: undefined,
        deathPlace: undefined,
        biography: undefined,
        nationality: undefined,
        profession: undefined,
        title: undefined,
        gndLink: undefined,
        externalUrls: [],
        artworksRef: {
          module: 'Object',
          totalSizeLnu: 0,
          items: [],
        },
        personsRef: {
          module: 'Person',
          totalSizeLnu: 0,
          items: [],
        },
      };

      const mockCollection = {
        findOne: jest.fn().mockResolvedValue(mockRawData),
      };

      mockGetCollection.mockResolvedValue(mockCollection);
      mockTransformPerson.mockReturnValue(mockTransformedPerson);

      const result = await createPersonContext('456', 'de');

      expect(result).toEqual({
        type: 'person',
        id: 456,
        lang: 'de',
        history: [],
        person: mockTransformedPerson,
      });

      expect(mockGetCollection).toHaveBeenCalledWith('persons');
      expect(mockCollection.findOne).toHaveBeenCalledWith({ Id: 456 });
    });

    it('should throw error when person not found', async () => {
      const mockCollection = {
        findOne: jest.fn().mockResolvedValue(null),
      };

      mockGetCollection.mockResolvedValue(mockCollection);

      await expect(createPersonContext('999')).rejects.toThrow(
        'Person not found'
      );
    });
  });

  describe('Language handling', () => {
    it('should default to English for invalid language', async () => {
      mockClassifyQuery.mockResolvedValue('artwork_specific');
      mockRewriteQuery.mockResolvedValue('What is this artwork about?');
      mockAnswerRag.mockResolvedValue({
        answer: 'Test',
        citations: [],
        used: {},
      });

      const mockArtworkContext: ArtworkContext = {
        type: 'artwork',
        id: 123,
        lang: 'en',
        history: [],
        artwork: {
          title: 'Test Artwork',
          personListLabel: 'Test Artist',
          onView: true,
        },
        personIds: [456, 789],
      };

      const mockRequest = new NextRequest(
        'http://localhost:3000/api/en/rag/answer',
        {
          method: 'POST',
          body: JSON.stringify({ q: 'What is this?', lang: 'fr' }),
        }
      );

      await handleRAGRequest(mockRequest, mockArtworkContext);

      expect(mockAnswerRag).toHaveBeenCalledWith(
        expect.objectContaining({
          lang: 'en', // Should default to English
        })
      );
    });
  });
}); // Test comment for prettier formatting
