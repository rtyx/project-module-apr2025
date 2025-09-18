import { chunkText, roughTokens } from '@/transform/chunk';

// Mock LangChain's RecursiveCharacterTextSplitter
jest.mock('langchain/text_splitter', () => ({
  RecursiveCharacterTextSplitter: jest.fn().mockImplementation(config => ({
    splitText: jest.fn().mockImplementation(async (text: string) => {
      // Robust mock that avoids infinite loops when overlap >= chunkSize
      const sizeRaw = (config && config.chunkSize) || 800;
      const overlapRaw = (config && config.chunkOverlap) || 100;
      const chunkSize = Math.max(1, sizeRaw);
      const overlap = Math.min(
        Math.max(0, overlapRaw),
        Math.max(0, chunkSize - 1)
      );

      if (!text || text.length === 0) return [];
      if (text.length <= chunkSize) return [text];

      const chunks: string[] = [];
      let start = 0;

      while (start < text.length) {
        const end = Math.min(start + chunkSize, text.length);
        chunks.push(text.slice(start, end));
        if (end >= text.length) break;
        start = Math.max(0, end - overlap);
        if (start >= text.length) break;
      }

      return chunks;
    }),
  })),
}));

describe('Text Chunking Module', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('chunkText', () => {
    it('should handle empty text', async () => {
      const result = await chunkText('');
      expect(result).toEqual([]);
    });

    it('should handle whitespace-only text', async () => {
      const result = await chunkText('   \n\t  ');
      expect(result).toEqual([]);
    });

    it('should handle text shorter than chunk size', async () => {
      const shortText = 'This is a short text.';
      const result = await chunkText(shortText, { size: 100 });

      expect(result).toEqual([shortText]);
    });

    it('should handle text exactly at chunk size', async () => {
      const text = 'A'.repeat(100);
      const result = await chunkText(text, { size: 100 });

      expect(result).toEqual([text]);
    });

    it('should chunk long text with default parameters', async () => {
      const longText = 'A'.repeat(1500); // Longer than default 800
      const result = await chunkText(longText);

      expect(result.length).toBeGreaterThan(1);
      expect(result.every(chunk => chunk.length > 0)).toBe(true);
    });

    it('should use custom chunk size', async () => {
      const text = 'A'.repeat(300);
      const result = await chunkText(text, { size: 100, overlap: 10 });

      expect(result.length).toBeGreaterThan(1);
      expect(result.every(chunk => chunk.length <= 100)).toBe(true);
    });

    it('should use custom overlap', async () => {
      const text = 'A'.repeat(300);
      const result = await chunkText(text, { size: 100, overlap: 50 });

      expect(result.length).toBeGreaterThan(1);
      // Overlap should create more chunks
    });

    it('should handle realistic text content', async () => {
      const realText = `
        This is a paragraph about an artwork. It contains multiple sentences and describes various aspects of the piece.

        This is another paragraph that provides additional context and historical information about the artwork.

        The final paragraph discusses the artistic techniques and materials used in the creation of this masterpiece.
      `;

      const result = await chunkText(realText, { size: 200, overlap: 50 });

      expect(result.length).toBeGreaterThan(0);
      expect(result.every(chunk => chunk.trim().length > 0)).toBe(true);
    });

    it('should handle text with special characters', async () => {
      const textWithSpecials =
        'Text with "quotes", (parentheses), [brackets], and émojis 🎨 & symbols!';
      const result = await chunkText(textWithSpecials);

      expect(result).toEqual([textWithSpecials]);
    });

    it('should handle text with line breaks and formatting', async () => {
      const formattedText = `Title: The Starry Night

Artist: Vincent van Gogh
Date: 1889

Description:
This painting depicts a swirling night sky over a village.
The brushwork is bold and expressive.

Provenance:
- Private collection (1890-1900)
- Museum acquisition (1900)`;

      const result = await chunkText(formattedText, { size: 150 });

      expect(result.length).toBeGreaterThan(0);
      expect(result.every(chunk => chunk.trim().length > 0)).toBe(true);
    });

    it('should filter out empty chunks after trimming', async () => {
      // Arrange the next splitter instance to return empty/whitespace chunks
      const { RecursiveCharacterTextSplitter } = jest.requireMock(
        'langchain/text_splitter'
      ) as {
        RecursiveCharacterTextSplitter: jest.Mock;
      };
      (RecursiveCharacterTextSplitter as jest.Mock).mockImplementationOnce(
        () => ({
          splitText: jest
            .fn()
            .mockResolvedValue([
              'Valid chunk 1',
              '   ',
              'Valid chunk 2',
              '',
              '\n\t',
              'Valid chunk 3',
            ]),
        })
      );

      const result = await chunkText('Some text content', { size: 5 });

      expect(result).toEqual([
        'Valid chunk 1',
        'Valid chunk 2',
        'Valid chunk 3',
      ]);
    });

    it('should respect provided chunk size and overlap configuration', async () => {
      const text = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.repeat(10);
      const size = 50;
      const overlap = 10;
      const chunks = await chunkText(text, { size, overlap });

      expect(chunks.length).toBeGreaterThan(1);
      expect(chunks.every(c => c.length <= size)).toBe(true);
      if (chunks.length >= 2) {
        const shared = Math.min(overlap, chunks[0].length, chunks[1].length);
        expect(chunks[0].slice(-shared)).toBe(chunks[1].slice(0, shared));
      }
    });

    it('should use default parameters when none provided', async () => {
      const text = 'A'.repeat(1500);
      const chunks = await chunkText(text);
      expect(chunks.length).toBeGreaterThan(1);
      expect(chunks.every(c => c.length <= 800)).toBe(true);
      if (chunks.length >= 2) {
        const shared = 100; // default overlap
        expect(chunks[0].slice(-shared)).toBe(chunks[1].slice(0, shared));
      }
    });

    it('should handle very long text efficiently', async () => {
      const veryLongText = 'This is a sentence. '.repeat(1000); // ~20,000 characters

      const startTime = Date.now();
      const result = await chunkText(veryLongText, { size: 400, overlap: 50 });
      const endTime = Date.now();

      expect(result.length).toBeGreaterThan(1);
      expect(endTime - startTime).toBeLessThan(1000); // Should complete in under 1 second
    });

    it('should preserve text content integrity', async () => {
      const originalText = 'First sentence. Second sentence. Third sentence.';
      const result = await chunkText(originalText, { size: 25, overlap: 5 });

      // Reconstruct by removing the configured overlap
      const combinedText =
        result[0] +
        result
          .slice(1)
          .map(c => c.slice(5))
          .join('');
      expect(combinedText).toContain('First sentence');
      expect(combinedText).toContain('Second sentence');
      expect(combinedText).toContain('Third sentence');
    });
  });

  describe('roughTokens', () => {
    it('should calculate tokens for empty string', () => {
      expect(roughTokens('')).toBe(0);
    });

    it('should calculate tokens for null/undefined', () => {
      expect(roughTokens(null as unknown as string)).toBe(0);
      expect(roughTokens(undefined as unknown as string)).toBe(0);
    });

    it('should calculate tokens for short text', () => {
      const text = 'Hello world';
      const result = roughTokens(text);

      expect(result).toBe(Math.ceil(text.length / 4));
      expect(result).toBe(3); // 11 characters / 4 = 2.75, ceil = 3
    });

    it('should calculate tokens for longer text', () => {
      const text =
        'This is a longer piece of text that contains multiple words and sentences.';
      const result = roughTokens(text);

      expect(result).toBe(Math.ceil(text.length / 4));
      expect(result).toBe(19); // 74 characters / 4 = 18.5, ceil = 19
    });

    it('should handle text with spaces and punctuation', () => {
      const text = 'Hello, world! How are you today?';
      const result = roughTokens(text);

      expect(result).toBe(Math.ceil(text.length / 4));
      expect(result).toBe(8); // 32 characters / 4 = 8
    });

    it('should handle text with special characters', () => {
      const text = 'Café, naïve, résumé, 日本語';
      const result = roughTokens(text);

      expect(result).toBe(Math.ceil(text.length / 4));
    });

    it('should handle very long text', () => {
      const longText = 'A'.repeat(1000);
      const result = roughTokens(longText);

      expect(result).toBe(250); // 1000 / 4 = 250
    });

    it('should handle newlines and whitespace', () => {
      const textWithWhitespace = 'Line 1\n\nLine 2\t\tLine 3   ';
      const result = roughTokens(textWithWhitespace);

      expect(result).toBe(Math.ceil(textWithWhitespace.length / 4));
    });

    it('should be consistent with multiple calls', () => {
      const text = 'Consistent test text';
      const result1 = roughTokens(text);
      const result2 = roughTokens(text);

      expect(result1).toBe(result2);
    });

    it('should handle edge case with exactly divisible by 4', () => {
      const text = 'ABCD'; // Exactly 4 characters
      const result = roughTokens(text);

      expect(result).toBe(1); // 4 / 4 = 1
    });

    it('should handle edge case with 1 character', () => {
      const text = 'A';
      const result = roughTokens(text);

      expect(result).toBe(1); // ceil(1 / 4) = 1
    });

    it('should provide reasonable estimates for typical artwork descriptions', () => {
      const artworkDescription = `This oil painting on canvas depicts a serene landscape with rolling hills and a distant village.
      The artist employed a warm color palette of earth tones and soft blues to create a sense of tranquility.
      The brushwork is loose and impressionistic, suggesting the influence of the French Impressionist movement.`;

      const result = roughTokens(artworkDescription);

      // This description is about 350 characters, so roughly ~88 tokens
      expect(result).toBeGreaterThanOrEqual(80);
      expect(result).toBeLessThan(100);
    });

    it('should provide reasonable estimates for biographical text', () => {
      const biography = `Vincent van Gogh (1853-1890) was a Dutch post-impressionist painter whose work had a profound influence on 20th-century art.
      Born in the Netherlands, he created approximately 2,100 artworks during his brief but productive career.`;

      const result = roughTokens(biography);

      // This biography is about 250 characters, so roughly 63 tokens
      expect(result).toBeGreaterThan(55);
      expect(result).toBeLessThan(70);
    });
  });

  describe('integration between chunkText and roughTokens', () => {
    it('should work together for token-based chunking estimation', async () => {
      const text =
        'This is a test text for integration testing between chunking and token estimation functions.';
      const chunks = await chunkText(text, { size: 50, overlap: 10 });

      const tokenCounts = chunks.map(chunk => roughTokens(chunk));

      expect(tokenCounts.every(count => count > 0)).toBe(true);
      expect(tokenCounts.every(count => count <= Math.ceil(50 / 4) + 5)).toBe(
        true
      ); // Account for overlap
    });

    it('should handle chunking large text and estimating tokens for each chunk', async () => {
      const largeText = `
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
        Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
        Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
        Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
      `.repeat(5); // Make it large enough to chunk

      const chunks = await chunkText(largeText, { size: 300, overlap: 50 });
      const totalTokens = chunks.reduce(
        (sum, chunk) => sum + roughTokens(chunk),
        0
      );

      expect(chunks.length).toBeGreaterThan(1);
      expect(totalTokens).toBeGreaterThan(roughTokens(largeText) * 0.8); // Account for overlap
    });
  });

  describe('error handling and edge cases', () => {
    it('should handle negative overlap gracefully', async () => {
      const result = await chunkText('Test text', { size: 100, overlap: -10 });
      expect(result.length).toBeGreaterThanOrEqual(0);
    });

    it('should handle extremely large chunk size', async () => {
      const text = 'Short text';
      const result = await chunkText(text, { size: 10000 });

      expect(result).toEqual([text]);
    });

    it('should handle overlap larger than chunk size', async () => {
      const text = 'This is a test text that is longer than the chunk size.';
      const result = await chunkText(text, { size: 20, overlap: 50 });

      expect(result.length).toBeGreaterThanOrEqual(0);
    });
  });
});
