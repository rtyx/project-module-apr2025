import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';

/**
 * Intelligent text chunking using LangChain's RecursiveCharacterTextSplitter
 * This respects natural boundaries like paragraphs, sentences, and words
 */
export async function chunkText(
  text: string,
  opts: { size?: number; overlap?: number } = {}
): Promise<string[]> {
  const size = Math.max(
    1,
    Number.isFinite(opts.size as number) ? (opts.size as number) : 800
  );
  const overlap = Math.max(
    0,
    Number.isFinite(opts.overlap as number) ? (opts.overlap as number) : 100
  );

  if (!text || text.trim().length === 0) return [];

  // If text is smaller than chunk size, return as single chunk
  if (text.length <= size) return [text.trim()];

  // Use LangChain's intelligent text splitter
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: size,
    chunkOverlap: overlap,
    // Respect these separators in order of preference
    separators: [
      '\n\n', // Paragraph breaks first
      '\n', // Line breaks
      '. ', // Sentences
      '! ', // Exclamations
      '? ', // Questions
      '; ', // Semi-colons
      ', ', // Commas
      ' ', // Words
      '', // Characters (fallback)
    ],
    // Keep separators in the chunks for better context
    keepSeparator: true,
  });

  const chunks = await splitter.splitText(text).catch((err: any) => {
    throw err;
  });
  return chunks
    .map((chunk: string) => chunk.trim())
    .filter((chunk: string) => chunk.length > 0);
}

/**
 * Estimate token count (rough approximation)
 */
export function roughTokens(s: string | null | undefined): number {
  const input = typeof s === 'string' ? s : '';
  return Math.ceil(input.length / 4);
}
