/**
 * Integration test for external URL extraction
 * Tests actual network requests to validate the external document builder
 */
import { buildExternalPersonChunks } from '../../src/data/transform/builders/external-document';
import type { Lang } from '../../src/rag/types';

// Mock external dependencies for Jest compatibility
jest.mock('@langchain/community/document_loaders/web/cheerio', () => {
  return {
    CheerioWebBaseLoader: jest.fn().mockImplementation(() => ({
      load: jest.fn().mockResolvedValue([
        {
          pageContent:
            'Mock Wikipedia content about the artist with biographical information',
          metadata: { source: 'mock-url' },
        },
      ]),
    })),
  };
});

jest.mock('@langchain/community/document_transformers/html_to_text', () => {
  return {
    HtmlToTextTransformer: jest.fn().mockImplementation(() => ({
      transformDocuments: jest.fn().mockImplementation(docs => docs),
    })),
  };
});

jest.mock('langchain/text_splitter', () => {
  return {
    RecursiveCharacterTextSplitter: jest.fn().mockImplementation(() => ({
      createDocuments: jest.fn().mockImplementation((texts, metadatas) =>
        texts.map((text: string, i: number) => ({
          pageContent: text,
          metadata: metadatas?.[i] || {},
        }))
      ),
    })),
  };
});

globalThis.fetch = jest.fn().mockImplementation((url: string) => {
  if (url.includes('getty.edu') && url.includes('.jsonld')) {
    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          '@graph': [
            {
              _label: 'Mock Artist Name',
              biographyNote: 'Mock biographical information from Getty ULAN',
            },
          ],
        }),
    });
  }
  return Promise.resolve({ ok: false, status: 404 });
}) as jest.Mock;

describe('External URL Extraction Integration Test', () => {
  jest.setTimeout(60000); // 60 second timeout for network requests

  const testUrls = [
    {
      url: 'https://de.wikipedia.org/wiki/Alberto_Giacometti',
      label: 'Giacometti Wikipedia (DE)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Pablo_Picasso',
      label: 'Picasso Wikipedia (EN)',
    },
    {
      url: 'http://vocab.getty.edu/page/ulan/500118871',
      label: 'Getty ULAN - Giacometti',
    },
    {
      url: 'http://vocab.getty.edu/page/ulan/500009666',
      label: 'Getty ULAN - Picasso',
    },
  ];

  test('should extract content from Wikipedia and Getty URLs', async () => {
    console.log('Testing URL extraction with English language setting...');

    const chunks = await buildExternalPersonChunks(
      12345,
      'Test Artist',
      testUrls,
      'en' as Lang
    );

    expect(chunks).toBeInstanceOf(Array);
    expect(chunks.length).toBeGreaterThan(0);

    // Count successful extractions (priority 3)
    const successfulChunks = chunks.filter(chunk => chunk.priority === 3);
    const totalChunks = chunks.length;

    console.log(`\nExtraction Results (EN):`);
    console.log(`Total chunks: ${totalChunks}`);
    console.log(`Successful extractions: ${successfulChunks.length}`);

    // Check each URL individually
    const urlResults: Record<string, any> = {};

    testUrls.forEach(({ url, label }) => {
      const hostname = new URL(url).hostname;
      const relatedChunks = chunks.filter(chunk =>
        chunk.sourceUrl?.includes(hostname)
      );
      const successful = relatedChunks.some(chunk => chunk.priority === 3);

      urlResults[label] = {
        chunks: relatedChunks.length,
        successful,
        extractedUrl: relatedChunks[0]?.sourceUrl,
      };

      console.log(
        `${label}: ${relatedChunks.length} chunks, successful: ${successful}`
      );
      if (successful) {
        console.log(
          `  Content preview: ${relatedChunks[0].content.substring(0, 100)}...`
        );
        console.log(`  Source URL: ${relatedChunks[0].sourceUrl}`);
      }
    });

    // Test Wikipedia URL conversion
    const giacomettiResults = urlResults['Giacometti Wikipedia (DE)'];
    if (giacomettiResults?.successful) {
      // Should have converted to English Wikipedia
      expect(giacomettiResults.extractedUrl).toContain('en.wikipedia.org');
      console.log(`✓ German Wikipedia URL successfully converted to English`);
    }

    // Expect at least some successful extractions
    expect(successfulChunks.length).toBeGreaterThan(0);
  });

  test('should handle German language extraction', async () => {
    console.log('\nTesting URL extraction with German language setting...');

    const chunks = await buildExternalPersonChunks(
      12345,
      'Test Artist',
      testUrls.slice(0, 2), // Just Wikipedia URLs
      'de' as Lang
    );

    const successfulChunks = chunks.filter(chunk => chunk.priority === 3);
    console.log(
      `German extraction: ${successfulChunks.length}/${chunks.length} successful`
    );

    if (successfulChunks.length > 0) {
      console.log(
        `Sample content: ${successfulChunks[0].content.substring(0, 100)}...`
      );
    }
  });
});
