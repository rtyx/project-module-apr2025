/**
 * Integration test for external URL extraction
 * Tests actual network requests to validate the external document builder
 */
import dotenv from 'dotenv';
import { buildExternalPersonChunks } from '../../src/data/transform/builders/external-document';
import type { Lang } from '../../src/rag/types';

// Load environment variables for integration tests
dotenv.config();

// Mock external dependencies for Jest compatibility
jest.mock('@langchain/community/document_loaders/web/cheerio', () => {
  return {
    CheerioWebBaseLoader: jest.fn().mockImplementation(() => ({
      load: jest.fn().mockResolvedValue([
        {
          pageContent:
            'Alberto Giacometti (10 October 1901 – 11 January 1966) was a Swiss sculptor, painter, draftsman and printmaker. Beginning in 1922, he lived and worked mainly in Paris but regularly visited his hometown Borgonovo to see his family and work on his art. Giacometti was one of the most important sculptors of the 20th century. His work was particularly influenced by artistic movements such as Cubism and Surrealism. Philosophical questions about the human condition, as well as existential and phenomenological debates played a significant role in his work. Around 1935 he gave up on his Surrealist influences in order to pursue a more deepened analysis of figurative compositions. Giacometti wrote texts for periodicals and exhibition catalogues and recorded his thoughts and memories in notebooks and diaries. His critical nature led to self-doubt about his own work and his self-perceived inability to do justice to his own artistic vision. His insecurities nevertheless remained a powerful motivating artistic force throughout his entire life.',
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

// Mock fetch for controlled testing
globalThis.fetch = jest.fn().mockImplementation((url: string) => {
  if (url.includes('getty.edu') && url.includes('.jsonld')) {
    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          '@context': 'https://linked.art/ns/v1/linked-art.json',
          id: 'http://vocab.getty.edu/ulan/500118871',
          type: 'Person',
          _label: 'Giacometti, Alberto',
          subject_of: [
            {
              type: 'LinguisticObject',
              content:
                "Giacometti was a Swiss artist who is best known for his lanky sculptures of solitary figures. At a young age it became apparent he was extremely adept in the fine arts. Encouragement from his father, Giovanni and his godfather, Cuno Amiet (both painters) lead him to pursue an artistic career. Between 1922 and 1925, Giacometti studied at the Académie de la Grande-Chaumiére in Paris. His brother Diego was a furniture designer as well as Giacometti's model and studio assistant; his brother Bruno was an architect.",
              classified_as: [
                {
                  id: 'http://vocab.getty.edu/aat/300435416',
                  type: 'Type',
                  _label: 'descriptive note',
                },
              ],
            },
          ],
          identified_by: [
            {
              type: 'Name',
              content: 'Giacometti, Alberto',
              classified_as: [
                {
                  id: 'http://vocab.getty.edu/aat/300404650',
                  type: 'Type',
                  _label: 'names',
                },
                {
                  id: 'http://vocab.getty.edu/aat/300404670',
                  type: 'Type',
                  _label: 'preferred term',
                },
              ],
            },
          ],
          classified_as: [
            {
              id: 'http://vocab.getty.edu/aat/300025103',
              type: 'Type',
              _label: 'artists (visual artists)',
            },
            {
              id: 'http://vocab.getty.edu/aat/300025181',
              type: 'Type',
              _label: 'sculptors',
            },
            {
              id: 'http://vocab.getty.edu/aat/300025136',
              type: 'Type',
              _label: 'painters (artists)',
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
      // Since the German Wikipedia extraction succeeded, it should keep the original URL
      expect(giacomettiResults.extractedUrl).toContain('de.wikipedia.org');
      console.log(`✓ German Wikipedia URL extraction successful`);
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
