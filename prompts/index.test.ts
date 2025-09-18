import {
  type ContextDoc,
  formatContext,
  sanitizeQuestion,
  systemPrompt,
  userPrompt,
} from '@/prompts';
import type { Lang } from '@/rag/types';

describe('Prompts Module', () => {
  describe('sanitizeQuestion', () => {
    it('should trim whitespace', () => {
      expect(sanitizeQuestion('  hello world  ')).toBe('hello world');
    });

    it('should collapse multiple spaces', () => {
      expect(sanitizeQuestion('hello    world')).toBe('hello world');
    });

    it('should handle mixed whitespace characters', () => {
      expect(sanitizeQuestion('hello\t\n  world\n\n')).toBe('hello world');
    });

    it('should handle empty string', () => {
      expect(sanitizeQuestion('')).toBe('');
    });

    it('should handle only whitespace', () => {
      expect(sanitizeQuestion('   \t\n  ')).toBe('');
    });

    it('should handle single word', () => {
      expect(sanitizeQuestion('hello')).toBe('hello');
    });

    it('should preserve internal single spaces', () => {
      expect(sanitizeQuestion('hello world')).toBe('hello world');
    });

    it('should handle special characters', () => {
      expect(sanitizeQuestion('hello,   world!')).toBe('hello, world!');
    });

    it('should handle unicode characters', () => {
      expect(sanitizeQuestion('café   naïve')).toBe('café naïve');
    });

    it('should handle long text with multiple space issues', () => {
      const input =
        '  This   is\ta\n\nlong    text  with   many\tspacing\n  issues  ';
      const expected = 'This is a long text with many spacing issues';
      expect(sanitizeQuestion(input)).toBe(expected);
    });
  });

  describe('systemPrompt', () => {
    it('should generate basic English system prompt', () => {
      const prompt = systemPrompt('en');

      expect(prompt).toContain('You are a knowledgeable museum assistant');
      expect(prompt).toContain('Not specified in this record');
      expect(prompt).toContain('Oil on oak panel');
      expect(prompt).toContain("I don't have information about that");
    });

    it('should generate basic German system prompt', () => {
      const prompt = systemPrompt('de');

      expect(prompt).toContain('You are a knowledgeable museum assistant');
      expect(prompt).toContain('Im Datensatz nicht angegeben');
      expect(prompt).toContain('Öl auf Eichenholz');
      expect(prompt).toContain('Dazu habe ich keine Informationen');
    });

    it('should include artwork context when provided', () => {
      const artworkContext = {
        id: 123,
        title: 'The Starry Night',
        artist: 'Vincent van Gogh',
        metadata: 'On view: Yes\nDimensions: 73.7 cm × 92.1 cm',
      };

      const prompt = systemPrompt('en', artworkContext);

      expect(prompt).toContain('CURRENT ARTWORK CONTEXT');
      expect(prompt).toContain(
        '"The Starry Night" by Vincent van Gogh (ID: 123)'
      );
      expect(prompt).toContain('On view: Yes');
      expect(prompt).toContain('Dimensions: 73.7 cm × 92.1 cm');
    });

    it('should include person context when provided', () => {
      const personContext = {
        id: 456,
        name: 'Pablo Picasso',
        dates: '1881-1973',
        metadata: 'GND Link: Available\nNationality: Spanish',
      };

      const prompt = systemPrompt('en', undefined, personContext);

      expect(prompt).toContain('CURRENT PERSON CONTEXT');
      expect(prompt).toContain('Pablo Picasso (1881-1973) (ID: 456)');
      expect(prompt).toContain('GND Link: Available');
      expect(prompt).toContain('Nationality: Spanish');
    });

    it('should handle artwork context with missing fields', () => {
      const artworkContext = {
        id: 123,
        // Missing title, artist, metadata
      };

      const prompt = systemPrompt('en', artworkContext);

      expect(prompt).toContain('CURRENT ARTWORK CONTEXT');
      expect(prompt).toContain('"Untitled" by Unknown Artist (ID: 123)');
    });

    it('should handle person context with missing fields', () => {
      const personContext = {
        id: 456,
        name: 'Unknown Artist',
        // Missing dates, metadata
      };

      const prompt = systemPrompt('en', undefined, personContext);

      expect(prompt).toContain('CURRENT PERSON CONTEXT');
      expect(prompt).toContain('Unknown Artist (ID: 456)');
      expect(prompt).not.toContain('(1881-1973)'); // No dates
    });

    it('should include both artwork and person context', () => {
      const artworkContext = {
        id: 123,
        title: "Les Demoiselles d'Avignon",
        artist: 'Pablo Picasso',
      };

      const personContext = {
        id: 456,
        name: 'Pablo Picasso',
        dates: '1881-1973',
      };

      const prompt = systemPrompt('en', artworkContext, personContext);

      expect(prompt).toContain('CURRENT ARTWORK CONTEXT');
      expect(prompt).toContain('CURRENT PERSON CONTEXT');
      expect(prompt).toContain("Les Demoiselles d'Avignon");
      expect(prompt).toContain('Pablo Picasso (1881-1973)');
    });

    it('should include context-specific rules when context is provided', () => {
      const artworkContext = {
        id: 123,
        title: 'Test Artwork',
        artist: 'Test Artist',
      };

      const prompt = systemPrompt('en', artworkContext);

      expect(prompt).toContain('IMPORTANT: When asked about people');
      expect(prompt).toContain(
        'always mention their specific relationship to the current artwork'
      );
    });

    it('should not include context-specific rules when no context provided', () => {
      const prompt = systemPrompt('en');

      expect(prompt).not.toContain('IMPORTANT: When asked about people');
    });

    it('should handle edge case with empty strings in context', () => {
      const artworkContext = {
        id: 123,
        title: '',
        artist: '',
        metadata: '',
      };

      const prompt = systemPrompt('en', artworkContext);

      expect(prompt).toContain('"Untitled" by Unknown Artist (ID: 123)');
    });

    it('should handle German language with artwork context', () => {
      const artworkContext = {
        id: 123,
        title: 'Die Sternennacht',
        artist: 'Vincent van Gogh',
        metadata: 'Ausgestellt: Ja',
      };

      const prompt = systemPrompt('de', artworkContext);

      expect(prompt).toContain('"Die Sternennacht" by Vincent van Gogh');
      expect(prompt).toContain('Ausgestellt: Ja');
    });

    it('should preserve exact text formatting in context metadata', () => {
      const artworkContext = {
        id: 123,
        title: 'Test Artwork',
        artist: 'Test Artist',
        metadata: 'Line 1\nLine 2\n\nLine 4',
      };

      const prompt = systemPrompt('en', artworkContext);

      expect(prompt).toContain('Line 1\nLine 2\n\nLine 4');
    });
  });

  describe('formatContext', () => {
    it('should format empty context', () => {
      const result = formatContext([]);

      expect(result.formatted).toBe('');
      expect(result.citations).toEqual([]);
    });

    it('should format single document', () => {
      const docs: ContextDoc[] = [
        {
          id: 'doc1',
          type: 'artwork',
          sourceId: 123,
          lang: 'en',
          title: 'Test Artwork',
          text: 'This is a test artwork description.',
          score: 0.95,
          meta: { onView: true },
        },
      ];

      const result = formatContext(docs);

      expect(result.formatted).toContain('[1] artwork:123 en — Test Artwork');
      expect(result.formatted).toContain('This is a test artwork description.');
      expect(result.formatted).toContain('{"onView":true}');

      expect(result.citations).toHaveLength(1);
      expect(result.citations[0]).toEqual({
        n: 1,
        id: 'doc1',
        type: 'artwork',
        sourceId: 123,
        lang: 'en',
        title: 'Test Artwork',
        score: 0.95,
        sourceType: undefined,
        sourceUrl: undefined,
        extractedAt: undefined,
      });
    });

    it('should group documents by type, sourceId, and language', () => {
      const docs: ContextDoc[] = [
        {
          id: 'doc1',
          type: 'artwork',
          sourceId: 123,
          lang: 'en',
          title: 'Artwork',
          text: 'First chunk',
          score: 0.9,
        },
        {
          id: 'doc2',
          type: 'artwork',
          sourceId: 123,
          lang: 'en',
          title: 'Artwork',
          text: 'Second chunk',
          score: 0.8,
        },
        {
          id: 'doc3',
          type: 'person',
          sourceId: 456,
          lang: 'en',
          title: 'Artist',
          text: 'Artist info',
          score: 0.7,
        },
      ];

      const result = formatContext(docs);

      expect(result.citations).toHaveLength(2); // Two groups
      expect(result.formatted).toContain('[1] artwork:123 en');
      expect(result.formatted).toContain('[2] person:456 en');
      expect(result.formatted).toContain(
        'First chunk\n\n-----\n\nSecond chunk'
      );
    });

    it('should handle documents without titles', () => {
      const docs: ContextDoc[] = [
        {
          id: 'doc1',
          type: 'artwork',
          sourceId: 123,
          lang: 'en',
          text: 'Content without title',
          score: 0.8,
        },
      ];

      const result = formatContext(docs);

      expect(result.formatted).toContain('[1] artwork:123 en');
      expect(result.formatted).not.toContain(' — '); // No title separator
    });

    it('should handle documents without metadata', () => {
      const docs: ContextDoc[] = [
        {
          id: 'doc1',
          type: 'artwork',
          sourceId: 123,
          lang: 'en',
          text: 'Content without metadata',
        },
      ];

      const result = formatContext(docs);

      expect(result.formatted).toContain('[1] artwork:123 en');
      expect(result.formatted).toContain('\n\nContent without metadata');
    });

    it('should handle external documents with source metadata', () => {
      const docs: ContextDoc[] = [
        {
          id: 'ext1',
          type: 'external',
          sourceId: 999,
          lang: 'en',
          title: 'Wikipedia Article',
          text: 'External content from Wikipedia',
          meta: {
            sourceType: 'wikipedia',
            sourceUrl: 'https://en.wikipedia.org/wiki/artwork',
            extractedAt: new Date('2023-01-01T10:00:00Z'),
          },
        },
      ];

      const result = formatContext(docs);

      expect(result.citations[0]).toEqual({
        n: 1,
        id: 'ext1',
        type: 'external',
        sourceId: 999,
        lang: 'en',
        title: 'Wikipedia Article',
        score: undefined,
        sourceType: 'wikipedia',
        sourceUrl: 'https://en.wikipedia.org/wiki/artwork',
        extractedAt: new Date('2023-01-01T10:00:00Z'),
      });
    });

    it('should handle multiple documents with complex metadata', () => {
      const docs: ContextDoc[] = [
        {
          id: 'doc1',
          type: 'artwork',
          sourceId: 123,
          lang: 'de',
          title: 'Kunstwerk',
          text: 'Deutsche Beschreibung',
          meta: {
            onView: true,
            categories: ['Malerei', 'Landschaft'],
            systematics: ['Europäische Kunst'],
          },
        },
        {
          id: 'doc2',
          type: 'person',
          sourceId: 456,
          lang: 'en',
          title: 'Artist Biography',
          text: 'Artist was born in 1881',
          meta: {
            personSort: 'Artist, Famous',
          },
        },
      ];

      const result = formatContext(docs);

      expect(result.citations).toHaveLength(2);
      expect(result.formatted).toContain('[1] artwork:123 de — Kunstwerk');
      expect(result.formatted).toContain(
        '[2] person:456 en — Artist Biography'
      );
      expect(result.formatted).toContain('===== GROUP BREAK =====');
    });

    it('should preserve document order within groups', () => {
      const docs: ContextDoc[] = [
        {
          id: 'doc1',
          type: 'artwork',
          sourceId: 123,
          lang: 'en',
          text: 'First text',
        },
        {
          id: 'doc3',
          type: 'artwork',
          sourceId: 123,
          lang: 'en',
          text: 'Third text',
        },
        {
          id: 'doc2',
          type: 'artwork',
          sourceId: 123,
          lang: 'en',
          text: 'Second text',
        },
      ];

      const result = formatContext(docs);

      expect(result.formatted).toContain(
        'First text\n\n-----\n\nThird text\n\n-----\n\nSecond text'
      );
    });

    it('should handle empty text content', () => {
      const docs: ContextDoc[] = [
        {
          id: 'doc1',
          type: 'artwork',
          sourceId: 123,
          lang: 'en',
          text: '',
        },
      ];

      const result = formatContext(docs);

      expect(result.formatted).toContain('[1] artwork:123 en');
      expect(result.citations).toHaveLength(1);
    });

    it('should handle different language variants', () => {
      const docs: ContextDoc[] = [
        {
          id: 'doc1',
          type: 'artwork',
          sourceId: 123,
          lang: 'en',
          text: 'English description',
        },
        {
          id: 'doc2',
          type: 'artwork',
          sourceId: 123,
          lang: 'de',
          text: 'Deutsche Beschreibung',
        },
      ];

      const result = formatContext(docs);

      expect(result.citations).toHaveLength(2); // Different languages = different groups
      expect(result.formatted).toContain('[1] artwork:123 en');
      expect(result.formatted).toContain('[2] artwork:123 de');
    });
  });

  describe('userPrompt', () => {
    it('should format basic user prompt', () => {
      const question = 'What is this artwork?';
      const context = '[1] artwork:123 en\nThis is a test artwork.';

      const prompt = userPrompt(question, context);

      expect(prompt).toContain('Question: What is this artwork?');
      expect(prompt).toContain(
        'Context:\n[1] artwork:123 en\nThis is a test artwork.'
      );
      expect(prompt).toContain('IMPORTANT:');
      expect(prompt).toContain('For questions about this specific artwork');
      expect(prompt).toContain('Always cite your sources with [1], [2], etc.');
    });

    it('should handle empty question', () => {
      const question = '';
      const context = 'Some context';

      const prompt = userPrompt(question, context);

      expect(prompt).toContain('Question: ');
      expect(prompt).toContain('Context:\nSome context');
    });

    it('should handle empty context', () => {
      const question = 'Test question';
      const context = '';

      const prompt = userPrompt(question, context);

      expect(prompt).toContain('Question: Test question');
      expect(prompt).toContain('Context:\n');
    });

    it('should preserve context formatting', () => {
      const question = 'Tell me about this artwork';
      const context = `[1] artwork:123 en — The Starry Night
{"onView":true}
This painting depicts a swirling night sky.

===== GROUP BREAK =====

[2] person:456 en — Vincent van Gogh
{"dates":"1853-1890"}
Van Gogh was a Dutch post-impressionist painter.`;

      const prompt = userPrompt(question, context);

      expect(prompt).toContain('[1] artwork:123 en — The Starry Night');
      expect(prompt).toContain('===== GROUP BREAK =====');
      expect(prompt).toContain('[2] person:456 en — Vincent van Gogh');
      expect(prompt).toContain('This painting depicts a swirling night sky.');
    });

    it('should handle special characters in question and context', () => {
      const question =
        'What technique was used in "La Liberté guidant le peuple"?';
      const context =
        '[1] artwork:789 fr — La Liberté guidant le peuple\nTechnique: Huile sur toile';

      const prompt = userPrompt(question, context);

      expect(prompt).toContain(
        'What technique was used in "La Liberté guidant le peuple"?'
      );
      expect(prompt).toContain('Technique: Huile sur toile');
    });

    it('should include all instruction components', () => {
      const prompt = userPrompt('Test question', 'Test context');

      expect(prompt).toContain('Question:');
      expect(prompt).toContain('Context:');
      expect(prompt).toContain('IMPORTANT:');
      expect(prompt).toContain('For questions about this specific artwork');
      expect(prompt).toContain('For general questions about the artist');
      expect(prompt).toContain('Always cite your sources');
      expect(prompt).toContain(
        'If specific information about this artwork is not in the context'
      );
    });

    it('should handle very long questions and context', () => {
      const longQuestion = 'This is a very long question '.repeat(20);
      const longContext =
        '[1] artwork:123 en\n' + 'Very long context content. '.repeat(100);

      const prompt = userPrompt(longQuestion, longContext);

      expect(prompt).toContain(longQuestion);
      expect(prompt).toContain(longContext);
      expect(prompt.length).toBeGreaterThan(2000);
    });
  });

  describe('integration tests', () => {
    it('should work together to create complete prompt flow', () => {
      // 1. Sanitize question
      const rawQuestion = '  What   is\tthis   artwork?  ';
      const cleanQuestion = sanitizeQuestion(rawQuestion);

      // 2. Create context documents
      const docs: ContextDoc[] = [
        {
          id: 'art1',
          type: 'artwork',
          sourceId: 123,
          lang: 'en',
          title: 'The Starry Night',
          text: 'This painting depicts a swirling night sky over a village.',
          score: 0.95,
          meta: { onView: true },
        },
        {
          id: 'person1',
          type: 'person',
          sourceId: 456,
          lang: 'en',
          title: 'Vincent van Gogh',
          text: 'Van Gogh was a Dutch post-impressionist painter.',
          score: 0.87,
        },
      ];

      // 3. Format context
      const { formatted } = formatContext(docs);

      // 4. Create system prompt
      const systemPromptText = systemPrompt('en', {
        id: 123,
        title: 'The Starry Night',
        artist: 'Vincent van Gogh',
      });

      // 5. Create user prompt
      const userPromptText = userPrompt(cleanQuestion, formatted);

      expect(cleanQuestion).toBe('What is this artwork?');
      expect(formatted).toContain('[1] artwork:123 en — The Starry Night');
      expect(formatted).toContain('[2] person:456 en — Vincent van Gogh');
      expect(systemPromptText).toContain('CURRENT ARTWORK CONTEXT');
      expect(userPromptText).toContain('Question: What is this artwork?');
      expect(userPromptText).toContain('[1] artwork:123 en — The Starry Night');
    });

    it('should handle multilingual workflow', () => {
      const germanQuestion = sanitizeQuestion('Was ist das für ein Kunstwerk?');

      const docs: ContextDoc[] = [
        {
          id: 'art1',
          type: 'artwork',
          sourceId: 123,
          lang: 'de',
          title: 'Die Sternennacht',
          text: 'Dieses Gemälde zeigt einen wirbelnden Nachthimmel.',
          score: 0.95,
        },
      ];

      const { formatted } = formatContext(docs);
      const systemPromptText = systemPrompt('de');
      const userPromptText = userPrompt(germanQuestion, formatted);

      expect(germanQuestion).toBe('Was ist das für ein Kunstwerk?');
      expect(formatted).toContain('[1] artwork:123 de — Die Sternennacht');
      expect(systemPromptText).toContain('Im Datensatz nicht angegeben');
      expect(userPromptText).toContain(
        'Question: Was ist das für ein Kunstwerk?'
      );
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle null and undefined inputs gracefully', () => {
      expect(() => sanitizeQuestion(null as any)).not.toThrow();
      expect(() => sanitizeQuestion(undefined as any)).not.toThrow();

      expect(() => formatContext(null as any)).toThrow();
      expect(() => formatContext(undefined as any)).toThrow();

      expect(() => systemPrompt(null as any)).not.toThrow();
      expect(() => userPrompt(null as any, null as any)).not.toThrow();
    });

    it('should handle malformed document structures', () => {
      const malformedDocs: any[] = [
        {
          id: 'doc1',
          // Missing required fields
          text: 'Some text',
        },
        {
          // Missing id
          type: 'artwork',
          sourceId: 123,
          lang: 'en',
          text: 'Some text',
        },
      ];

      expect(() => formatContext(malformedDocs)).not.toThrow();
    });

    it('should handle extreme input sizes', () => {
      const veryLongQuestion = 'A'.repeat(10000);
      const veryLongContext = 'B'.repeat(50000);

      expect(() => sanitizeQuestion(veryLongQuestion)).not.toThrow();
      expect(() => userPrompt(veryLongQuestion, veryLongContext)).not.toThrow();
    });

    it('should handle special unicode characters', () => {
      const unicodeQuestion = '🎨 What artwork is this? 中文 العربية';
      const unicodeText = 'Content with émojis 🖼️ and spëcial chars çñ';

      const cleanQuestion = sanitizeQuestion(unicodeQuestion);
      const docs: ContextDoc[] = [
        {
          id: 'doc1',
          type: 'artwork',
          sourceId: 123,
          lang: 'en',
          text: unicodeText,
        },
      ];

      const { formatted } = formatContext(docs);
      const prompt = userPrompt(cleanQuestion, formatted);

      expect(cleanQuestion).toContain('🎨');
      expect(formatted).toContain('🖼️');
      expect(prompt).toContain('🎨');
    });
  });
});
