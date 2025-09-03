import {
  classifyQuery,
  fetchPinnedArtworks,
  fetchPinnedMany,
  fetchPinnedPerson,
  handleNonRAGQuery,
  pickLang,
} from '@/app/api/[lang]/rag/answer/shared';
import { NextRequest } from 'next/server';

jest.mock('@/src/llm/client', () => ({
  chatComplete: jest.fn(),
}));

jest.mock('@/src/rag/stores/es', () => ({
  ES_INDEX: 'test-index',
  esClient: jest.fn(),
}));

import { chatComplete } from '@/src/llm/client';
import { esClient } from '@/src/rag/stores/es';

const mockChatComplete = chatComplete as jest.MockedFunction<any>;
const mockEsClient = esClient as jest.MockedFunction<any>;

describe('RAG Answer Shared Utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('classifyQuery', () => {
    beforeEach(() => {
      // Clear the internal cache between tests
      jest.doMock('@/app/api/[lang]/rag/answer/shared', () => {
        const originalModule = jest.requireActual(
          '@/app/api/[lang]/rag/answer/shared'
        );
        return {
          ...originalModule,
          __esModule: true,
        };
      });
    });

    it('should classify greeting patterns correctly', async () => {
      const greetings = ['hello', 'hi', 'hey', 'hallo', 'guten tag'];

      for (const greeting of greetings) {
        const result = await classifyQuery(greeting, 'en', [], 'artwork');
        expect(result).toBe('greeting');
      }
    });

    it('should classify gratitude patterns correctly', async () => {
      const gratitudes = ['thanks', 'thank you', 'danke', 'danke schön'];

      for (const gratitude of gratitudes) {
        const result = await classifyQuery(gratitude, 'en', [], 'artwork');
        expect(result).toBe('gratitude');
      }
    });

    it('should classify general knowledge patterns correctly', async () => {
      const generalQueries = [
        'what is impressionism',
        'explain baroque art',
        'how to paint',
        'history of art',
        'was ist kunst',
        'describe modern art',
      ];

      for (const query of generalQueries) {
        const result = await classifyQuery(query, 'en', [], 'artwork');
        expect(result).toBe('general_knowledge');
      }
    });

    it('should default to context-specific category', async () => {
      const artworkResult = await classifyQuery(
        'tell me about this',
        'en',
        [],
        'artwork'
      );
      expect(artworkResult).toBe('artwork_specific');

      const personResult = await classifyQuery(
        'tell me about this',
        'en',
        [],
        'person'
      );
      expect(personResult).toBe('person_specific');
    });

    it('should handle case insensitivity', async () => {
      const result1 = await classifyQuery('HELLO', 'en', [], 'artwork');
      expect(result1).toBe('greeting');

      const result2 = await classifyQuery('What Is Art', 'en', [], 'artwork');
      expect(result2).toBe('general_knowledge');
    });

    it('should handle German patterns correctly', async () => {
      const result1 = await classifyQuery(
        'was ist malerei',
        'de',
        [],
        'artwork'
      );
      expect(result1).toBe('general_knowledge');

      const result2 = await classifyQuery(
        'erkläre expressionismus',
        'de',
        [],
        'artwork'
      );
      expect(result2).toBe('general_knowledge');
    });

    it('should cache results for identical queries', async () => {
      // First call
      const result1 = await classifyQuery('hello', 'en', [], 'artwork');
      expect(result1).toBe('greeting');

      // Second call should return from cache (no additional processing)
      const result2 = await classifyQuery('hello', 'en', [], 'artwork');
      expect(result2).toBe('greeting');
    });

    it('should handle different context types in cache', async () => {
      const artworkResult = await classifyQuery(
        'test query',
        'en',
        [],
        'artwork'
      );
      expect(artworkResult).toBe('artwork_specific');

      const personResult = await classifyQuery(
        'test query',
        'en',
        [],
        'person'
      );
      expect(personResult).toBe('person_specific');
    });
  });

  describe('handleNonRAGQuery', () => {
    describe('greeting responses', () => {
      it('should return English greeting for artwork context', async () => {
        const result = await handleNonRAGQuery(
          'hello',
          'greeting',
          'en',
          'artwork'
        );

        expect(result.citations).toEqual([]);
        expect(result.used.model).toBe('greeting-handler');
        expect(result.answer).toContain('artwork');
        expect([
          'Hello! How can I help you explore this artwork?',
          'Hi there! What would you like to know about this artwork?',
          "Hey! I'm here to answer your questions about this artwork.",
        ]).toContain(result.answer);
      });

      it('should return German greeting for artwork context', async () => {
        const result = await handleNonRAGQuery(
          'hallo',
          'greeting',
          'de',
          'artwork'
        );

        expect(result.answer).toContain('Kunstwerk');
        expect([
          'Hallo! Wie kann ich Ihnen bei diesem Kunstwerk helfen?',
          'Guten Tag! Was möchten Sie über dieses Kunstwerk wissen?',
          'Hi! Ich beantworte gerne Ihre Fragen zu diesem Kunstwerk.',
        ]).toContain(result.answer);
      });

      it('should return person-specific greeting', async () => {
        const result = await handleNonRAGQuery(
          'hello',
          'greeting',
          'en',
          'person'
        );

        expect(result.answer).toContain('artist');
        expect([
          'Hello! How can I help you explore this artist?',
          'Hi there! What would you like to know about this artist?',
          "Hey! I'm here to answer your questions about this artist.",
        ]).toContain(result.answer);
      });
    });

    describe('gratitude responses', () => {
      it('should return English gratitude response', async () => {
        const result = await handleNonRAGQuery(
          'thank you',
          'gratitude',
          'en',
          'artwork'
        );

        expect(result.citations).toEqual([]);
        expect(result.used.model).toBe('gratitude-handler');
        expect([
          "You're welcome! Feel free to ask if you have any other questions.",
          "My pleasure! Let me know if there's anything else you'd like to know.",
          "Happy to help! Don't hesitate to ask more questions.",
        ]).toContain(result.answer);
      });

      it('should return German gratitude response', async () => {
        const result = await handleNonRAGQuery(
          'danke',
          'gratitude',
          'de',
          'artwork'
        );

        expect([
          'Gern geschehen! Ich helfe gerne weiter.',
          'Bitte schön! Ich helfe gerne weiter.',
          'Sehr gerne! Zögern Sie nicht, weitere Fragen zu stellen.',
        ]).toContain(result.answer);
      });
    });

    describe('general knowledge responses', () => {
      it('should call LLM for general knowledge questions in English', async () => {
        mockChatComplete.mockResolvedValue(
          'Impressionism was an art movement...'
        );

        const result = await handleNonRAGQuery(
          'what is impressionism',
          'general_knowledge',
          'en',
          'artwork'
        );

        expect(mockChatComplete).toHaveBeenCalledWith(
          [
            {
              role: 'system',
              content:
                'You are an art expert. Answer general art questions using your knowledge.',
            },
            { role: 'user', content: 'what is impressionism' },
          ],
          {
            model: process.env.LLM_MODEL || 'gpt-4o-mini',
            max_output_tokens: 300,
          }
        );

        expect(result.answer).toBe('Impressionism was an art movement...');
        expect(result.used.model).toBe('general_knowledge-handler');
      });

      it('should call LLM for general knowledge questions in German', async () => {
        mockChatComplete.mockResolvedValue(
          'Der Impressionismus war eine Kunstrichtung...'
        );

        const result = await handleNonRAGQuery(
          'was ist impressionismus',
          'general_knowledge',
          'de',
          'artwork'
        );

        expect(mockChatComplete).toHaveBeenCalledWith(
          [
            {
              role: 'system',
              content:
                'Du bist ein Kunstexperte. Beantworte allgemeine Kunstfragen basierend auf deinem Wissen.',
            },
            { role: 'user', content: 'was ist impressionismus' },
          ],
          {
            model: process.env.LLM_MODEL || 'gpt-4o-mini',
            max_output_tokens: 300,
          }
        );

        expect(result.answer).toBe(
          'Der Impressionismus war eine Kunstrichtung...'
        );
      });

      it('should use custom LLM model from environment', async () => {
        const originalModel = process.env.LLM_MODEL;
        process.env.LLM_MODEL = 'gpt-4';

        mockChatComplete.mockResolvedValue('Art answer');

        await handleNonRAGQuery(
          'what is art',
          'general_knowledge',
          'en',
          'artwork'
        );

        expect(mockChatComplete).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({
            model: 'gpt-4',
          })
        );

        process.env.LLM_MODEL = originalModel;
      });
    });
  });

  describe('pickLang', () => {
    it('should return German when lang is "de"', () => {
      const mockRequest = new NextRequest('http://localhost:3000/api/de/test');
      const result = pickLang(mockRequest, 'de');
      expect(result).toBe('de');
    });

    it('should return English when lang is "en"', () => {
      const mockRequest = new NextRequest('http://localhost:3000/api/en/test');
      const result = pickLang(mockRequest, 'en');
      expect(result).toBe('en');
    });

    it('should default to English for invalid language', () => {
      const mockRequest = new NextRequest('http://localhost:3000/api/fr/test');
      const result = pickLang(mockRequest, 'fr' as any);
      expect(result).toBe('en');
    });

    it('should default to English for undefined language', () => {
      const mockRequest = new NextRequest('http://localhost:3000/api/en/test');
      const result = pickLang(mockRequest, undefined);
      expect(result).toBe('en');
    });
  });

  describe('fetchPinnedMany', () => {
    it('should fetch pinned documents with correct ES query', async () => {
      const mockHits = {
        hits: {
          hits: [
            { _source: { id: 'doc1', sourceId: 123, section: 'facts' } },
            { _source: { id: 'doc2', sourceId: 123, section: 'facts' } },
          ],
        },
      };

      const mockEsClientInstance = {
        search: jest.fn().mockResolvedValue(mockHits),
      };

      mockEsClient.mockReturnValue(mockEsClientInstance);

      const result = await fetchPinnedMany(123, 'en', 'artwork', 'facts', 5);

      expect(mockEsClientInstance.search).toHaveBeenCalledWith({
        index: 'test-index',
        size: 5,
        _source: true,
        query: {
          bool: {
            must: [
              { term: { sourceId: 123 } },
              { term: { lang: 'en' } },
              { term: { type: 'artwork' } },
              { term: { 'section.keyword': 'facts' } },
            ],
            should: [{ rank_feature: { field: 'priority' } }],
            minimum_should_match: 0,
          },
        },
      });

      expect(result).toEqual([
        { id: 'doc1', sourceId: 123, section: 'facts' },
        { id: 'doc2', sourceId: 123, section: 'facts' },
      ]);
    });

    it('should handle empty search results', async () => {
      const mockHits = { hits: { hits: [] } };
      const mockEsClientInstance = {
        search: jest.fn().mockResolvedValue(mockHits),
      };
      mockEsClient.mockReturnValue(mockEsClientInstance);

      const result = await fetchPinnedMany(123, 'en', 'artwork', 'facts');

      expect(result).toEqual([]);
    });

    it('should handle missing hits structure', async () => {
      const mockHits = {};
      const mockEsClientInstance = {
        search: jest.fn().mockResolvedValue(mockHits),
      };
      mockEsClient.mockReturnValue(mockEsClientInstance);

      const result = await fetchPinnedMany(123, 'en', 'artwork', 'facts');

      expect(result).toEqual([]);
    });
  });

  describe('fetchPinnedPerson', () => {
    it('should call fetchPinnedMany with person parameters', async () => {
      const mockHits = {
        hits: {
          hits: [{ _source: { id: 'person1', section: 'bio' } }],
        },
      };

      const mockEsClientInstance = {
        search: jest.fn().mockResolvedValue(mockHits),
      };
      mockEsClient.mockReturnValue(mockEsClientInstance);

      const result = await fetchPinnedPerson(456, 'de', 'bio', 2);

      expect(mockEsClientInstance.search).toHaveBeenCalledWith(
        expect.objectContaining({
          size: 2,
          query: expect.objectContaining({
            bool: expect.objectContaining({
              must: expect.arrayContaining([
                { term: { sourceId: 456 } },
                { term: { lang: 'de' } },
                { term: { type: 'person' } },
                { term: { 'section.keyword': 'bio' } },
              ]),
            }),
          }),
        })
      );

      expect(result).toEqual([{ id: 'person1', section: 'bio' }]);
    });

    it('should use default size of 1', async () => {
      const mockHits = { hits: { hits: [] } };
      const mockEsClientInstance = {
        search: jest.fn().mockResolvedValue(mockHits),
      };
      mockEsClient.mockReturnValue(mockEsClientInstance);

      await fetchPinnedPerson(456, 'en', 'works');

      expect(mockEsClientInstance.search).toHaveBeenCalledWith(
        expect.objectContaining({ size: 1 })
      );
    });
  });

  describe('fetchPinnedArtworks', () => {
    it('should fetch artworks related to a person', async () => {
      const mockHits = {
        hits: {
          hits: [
            { _source: { id: 'artwork1', type: 'artwork', personIds: [456] } },
            {
              _source: {
                id: 'artwork2',
                type: 'artwork',
                personIds: [456, 789],
              },
            },
          ],
        },
      };

      const mockEsClientInstance = {
        search: jest.fn().mockResolvedValue(mockHits),
      };
      mockEsClient.mockReturnValue(mockEsClientInstance);

      const result = await fetchPinnedArtworks(456, 'en', 5);

      expect(mockEsClientInstance.search).toHaveBeenCalledWith({
        index: 'test-index',
        size: 5,
        _source: true,
        query: {
          bool: {
            must: [{ term: { lang: 'en' } }, { term: { type: 'artwork' } }],
            should: [
              { term: { personIds: 456 } },
              { rank_feature: { field: 'priority' } },
            ],
            minimum_should_match: 1,
          },
        },
      });

      expect(result).toEqual([
        { id: 'artwork1', type: 'artwork', personIds: [456] },
        { id: 'artwork2', type: 'artwork', personIds: [456, 789] },
      ]);
    });

    it('should use default size of 3', async () => {
      const mockHits = { hits: { hits: [] } };
      const mockEsClientInstance = {
        search: jest.fn().mockResolvedValue(mockHits),
      };
      mockEsClient.mockReturnValue(mockEsClientInstance);

      await fetchPinnedArtworks(456, 'en');

      expect(mockEsClientInstance.search).toHaveBeenCalledWith(
        expect.objectContaining({ size: 3 })
      );
    });
  });

  describe('Error handling', () => {
    it('should handle LLM client errors gracefully', async () => {
      mockChatComplete.mockRejectedValue(new Error('LLM service unavailable'));

      await expect(
        handleNonRAGQuery('what is art', 'general_knowledge', 'en', 'artwork')
      ).rejects.toThrow('LLM service unavailable');
    });

    it('should handle Elasticsearch errors gracefully', async () => {
      const mockEsClientInstance = {
        search: jest.fn().mockRejectedValue(new Error('ES connection failed')),
      };
      mockEsClient.mockReturnValue(mockEsClientInstance);

      await expect(
        fetchPinnedMany(123, 'en', 'artwork', 'facts')
      ).rejects.toThrow('ES connection failed');
    });
  });

  describe('Query categories constants', () => {
    it('should handle all defined query categories', async () => {
      // Test that we handle all expected categories without errors
      const categories = [
        'greeting',
        'gratitude',
        'general_knowledge',
        'artwork_specific',
        'person_specific',
      ];

      for (const category of ['greeting', 'gratitude', 'general_knowledge']) {
        if (category === 'general_knowledge') {
          mockChatComplete.mockResolvedValue('Test response');
        }

        const result = await handleNonRAGQuery(
          'test query',
          category,
          'en',
          'artwork'
        );
        expect(result).toHaveProperty('answer');
        expect(result).toHaveProperty('citations');
        expect(result).toHaveProperty('used');
      }
    });
  });
});
