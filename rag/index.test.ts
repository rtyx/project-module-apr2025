import { answerRag } from './index';
import type { AnswerParams } from './index';

// Mock the ES store functions
jest.mock('./stores/es', () => ({
  hybridSearch: jest.fn(),
}));

// Mock the prompt functions
jest.mock('../prompts', () => ({
  formatContext: jest.fn(),
  sanitizeQuestion: jest.fn(q => q.trim()),
  systemPrompt: jest.fn(() => 'System prompt'),
  userPrompt: jest.fn(() => 'User prompt'),
}));

// Mock the synthesize functions
jest.mock('./synthesize/select', () => ({
  selectContext: jest.fn(),
}));

import { hybridSearch } from './stores/es';
import {
  formatContext,
  sanitizeQuestion,
  systemPrompt,
  userPrompt,
} from '../prompts';
import { selectContext } from './synthesize/select';

const mockHybridSearch = hybridSearch as jest.MockedFunction<
  typeof hybridSearch
>;
const mockFormatContext = formatContext as jest.MockedFunction<
  typeof formatContext
>;
const mockSelectContext = selectContext as jest.MockedFunction<
  typeof selectContext
>;

describe('RAG Core Functions', () => {
  const basicParams: AnswerParams = {
    q: 'What is this artwork about?',
    lang: 'en',
    k: 10,
  };
  beforeEach(() => {
    jest.clearAllMocks();

    // Setup default mock implementations
    mockHybridSearch.mockResolvedValue([
      {
        id: 'test-1',
        src: {
          id: 'test-1',
          type: 'artwork',
          sourceId: 1,
          lang: 'en',
          chunk: 'Test artwork description',
          title: 'Test Artwork',
          section: 'overview',
          tokens: 10,
          embedding: [],
        },
        score: 0.9,
      },
    ]);

    mockSelectContext.mockReturnValue([
      {
        id: 'test-1',
        type: 'artwork',
        sourceId: 1,
        lang: 'en',
        title: 'Test Artwork',
        text: 'Test artwork description',
        score: 0.9,
      },
    ]);

    mockFormatContext.mockReturnValue({
      formatted: '[1] Test formatted context',
      citations: [
        {
          n: 1,
          id: 'test-1',
          type: 'artwork',
          sourceId: 1,
          lang: 'en',
          title: 'Test Artwork',
          score: 0.9,
        },
      ],
    });
  });

  describe('answerRag', () => {
    it('should process a basic RAG query successfully', async () => {
      const result = await answerRag(basicParams);

      expect(result).toBeDefined();
      expect(result.answer).toBe('Mocked response from runnable with history');
      expect(result.citations).toHaveLength(1);
      expect(result.used.lang).toBe('en');
      expect(result.used.k).toBe(10);
      expect(result.used.model).toBe('gpt-4o-mini');
    });

    it('should handle empty query', async () => {
      await expect(answerRag({ ...basicParams, q: '' })).rejects.toThrow(
        'Empty query'
      );
      await expect(answerRag({ ...basicParams, q: '   ' })).rejects.toThrow(
        'Empty query'
      );
    });

    it('should handle different languages', async () => {
      const deParams = { ...basicParams, lang: 'de' as const };
      const result = await answerRag(deParams);

      expect(result.used.lang).toBe('de');
      expect(mockHybridSearch).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Array),
        expect.any(Number),
        expect.objectContaining({ lang: 'de' }),
        expect.any(Object)
      );
    });

    it('should apply default parameters correctly', async () => {
      const result = await answerRag({ q: 'test query' });

      expect(result.used.lang).toBe('en'); // Default language
      expect(result.used.k).toBe(16); // Default k value
      expect(result.used.ctxBudget).toBe(4000); // Default context budget
    });

    it('should respect parameter limits', async () => {
      const result = await answerRag({
        q: 'test query',
        k: 50, // Should be capped at 24
        maxContextTokens: 10000, // Should be capped at 7000
      });

      expect(result.used.k).toBe(24);
      expect(result.used.ctxBudget).toBe(7000);
    });

    it('should handle filters correctly', async () => {
      const params: AnswerParams = {
        ...basicParams,
        filters: {
          type: ['artwork', 'person'],
          sourceId: [1, 2, 3],
          onView: true,
        },
      };

      await answerRag(params);

      expect(mockHybridSearch).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Array),
        expect.any(Number),
        expect.objectContaining({
          lang: 'en',
          type: ['artwork', 'person'],
          sourceId: [1, 2, 3],
          onView: true,
        }),
        expect.any(Object)
      );
    });

    it('should handle pinned documents', async () => {
      const pinnedDoc = {
        id: 'pinned-1',
        type: 'artwork',
        sourceId: 999,
        lang: 'en',
        title: 'Pinned Artwork',
        section: 'overview',
        chunk: 'Pinned content',
      };

      await answerRag({
        ...basicParams,
        pinned: [pinnedDoc],
      });

      expect(mockSelectContext).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            id: 'pinned-1',
            score: 1e9, // Pinned documents get highest score
          }),
        ]),
        expect.any(Number)
      );
    });

    it('should handle conversation history', async () => {
      const params: AnswerParams = {
        ...basicParams,
        history: [
          { role: 'user', content: 'Previous question' },
          { role: 'assistant', content: 'Previous answer' },
        ],
      };

      const result = await answerRag(params);
      expect(result).toBeDefined();
      // History should be passed to the runnable
    });

    it('should handle current artwork context', async () => {
      const params: AnswerParams = {
        ...basicParams,
        currentArtwork: {
          id: 123,
          title: 'Current Artwork',
          artist: 'Test Artist',
          metadata: 'Some metadata',
        },
      };

      const result = await answerRag(params);
      expect(result).toBeDefined();
    });

    it('should handle current person context', async () => {
      const params: AnswerParams = {
        ...basicParams,
        currentPerson: {
          id: 456,
          name: 'Test Person',
          dates: '1900-2000',
          metadata: 'Person metadata',
        },
      };

      const result = await answerRag(params);
      expect(result).toBeDefined();
    });

    it('should return appropriate response when no context available', async () => {
      mockSelectContext.mockReturnValue([]);

      const result = await answerRag(basicParams);

      expect(result.answer).toBe(
        "I don't have enough information in the corpus to answer that."
      );
      expect(result.citations).toHaveLength(0);
    });

    it('should return German no-info message for German queries', async () => {
      mockSelectContext.mockReturnValue([]);

      const result = await answerRag({ ...basicParams, lang: 'de' });

      expect(result.answer).toBe(
        'Ich finde dazu in diesem Korpus keine ausreichenden Informationen.'
      );
      expect(result.citations).toHaveLength(0);
    });

    it('should boost external content in search results', async () => {
      mockHybridSearch.mockResolvedValue([
        {
          id: 'external-1',
          src: {
            id: 'external-1',
            type: 'external',
            sourceId: 1,
            lang: 'en',
            chunk: 'External content',
            title: 'External Source',
            section: 'overview',
            tokens: 10,
            embedding: [],
          },
          score: 0.8,
        },
        {
          id: 'artwork-1',
          src: {
            id: 'artwork-1',
            type: 'artwork',
            sourceId: 2,
            lang: 'en',
            chunk: 'Artwork content',
            title: 'Artwork',
            section: 'overview',
            tokens: 10,
            embedding: [],
          },
          score: 0.9,
        },
      ]);

      await answerRag(basicParams);

      // Verify that external content gets boosted (score * 1.2)
      expect(mockSelectContext).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            id: 'external-1',
            score: 0.8 * 1.2, // Boosted score
          }),
          expect.objectContaining({
            id: 'artwork-1',
            score: 0.9, // Original score
          }),
        ]),
        expect.any(Number)
      );
    });

    it('should handle meta note in context', async () => {
      const params: AnswerParams = {
        ...basicParams,
        metaNote: 'Additional metadata information\n',
      };

      await answerRag(params);

      expect(userPrompt).toHaveBeenCalledWith(
        expect.any(String),
        expect.stringContaining('Additional metadata information')
      );
    });
  });

  describe('answer mode detection', () => {
    it('should detect value mode for specific property queries', async () => {
      const queries = [
        'What technique was used?',
        'What are the dimensions?',
        'What material is this?',
        'When was it made?',
        'Where is it on display?',
      ];

      for (const query of queries) {
        await answerRag({ q: query });
        // The mode detection affects the length hint in the prompt
        expect(userPrompt).toHaveBeenCalledWith(
          expect.stringContaining('Return only the value'),
          expect.any(String)
        );
      }
    });

    it('should detect rich mode for complex queries', async () => {
      const queries = [
        'What does this artwork depict and what is its significance?',
        'Why was this technique chosen by the artist?',
        'How does this relate to other works in the collection?',
      ];

      for (const query of queries) {
        jest.clearAllMocks();
        await answerRag({ q: query });
        expect(userPrompt).toHaveBeenCalledWith(
          expect.stringContaining('2–4 compact sentences'),
          expect.any(String)
        );
      }
    });

    it('should detect brief mode for short queries', async () => {
      await answerRag({ q: 'Who is the artist?' });
      expect(userPrompt).toHaveBeenCalledWith(
        expect.stringContaining('1–2 natural sentences'),
        expect.any(String)
      );
    });
  });

  describe('error handling', () => {
    it('should handle search errors gracefully', async () => {
      mockHybridSearch.mockRejectedValue(new Error('Elasticsearch error'));

      await expect(answerRag(basicParams)).rejects.toThrow(
        'Elasticsearch error'
      );
    });

    it('should handle context selection errors', async () => {
      mockSelectContext.mockImplementation(() => {
        throw new Error('Context selection error');
      });

      await expect(answerRag(basicParams)).rejects.toThrow(
        'Context selection error'
      );
    });

    it('should handle format context errors', async () => {
      mockFormatContext.mockImplementation(() => {
        throw new Error('Format context error');
      });

      const result = await answerRag(basicParams);
      expect(result).toBeDefined();
      expect(result.answer).toBe('Mocked response from runnable with history');
      expect(result.citations).toEqual([]);
    });
  });
});
