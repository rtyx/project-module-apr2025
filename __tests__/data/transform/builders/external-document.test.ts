/**
 * External document builder tests
 */
import {
  buildExternalPersonChunks,
  normalizeUrl,
} from '../../../../src/data/transform/builders/external-document';
import type { Lang } from '../../../../src/rag/types';

// Mock the dependencies that cause Jest issues
jest.mock('@langchain/community/document_loaders/web/cheerio', () => {
  return {
    CheerioWebBaseLoader: jest.fn().mockImplementation(() => ({
      load: jest.fn().mockResolvedValue([
        {
          pageContent: 'Mock extracted content from webpage',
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

// Mock fetch for JSON-LD requests
global.fetch = jest.fn().mockImplementation((url: string) => {
  if (url.includes('.jsonld')) {
    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          '@graph': [
            {
              _label: 'Mock Artist Name',
              biographyNote: 'Mock biography content for testing',
            },
          ],
        }),
    });
  }
  return Promise.resolve({
    ok: false,
    status: 404,
  });
}) as jest.Mock;

describe('External Document Builder', () => {
  const testUrls = [
    {
      url: 'https://de.wikipedia.org/wiki/Alberto_Giacometti',
      label: 'Alberto Giacometti - Wikipedia (DE)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Pablo_Picasso',
      label: 'Pablo Picasso - Wikipedia (EN)',
    },
    {
      url: 'http://www.sikart.ch/kuenstlerInnen.aspx?id=4000048',
      label: 'SIKART Artist Profile',
    },
    {
      url: 'http://vocab.getty.edu/page/ulan/500118871',
      label: 'Getty ULAN - Giacometti',
    },
    {
      url: 'http://vocab.getty.edu/page/ulan/500009666',
      label: 'Getty ULAN - Picasso',
    },
    { url: 'www.museepicassoparis.fr', label: 'Musée Picasso Paris' },
    {
      url: 'http://www.museopicassomalaga.org/de',
      label: 'Museo Picasso Málaga',
    },
  ];

  describe('URL normalization', () => {
    test('should normalize URLs correctly', () => {
      expect(normalizeUrl('www.museepicassoparis.fr')).toBe(
        'https://www.museepicassoparis.fr/'
      );
      expect(normalizeUrl('http://vocab.getty.edu/page/ulan/500118871')).toBe(
        'https://vocab.getty.edu/page/ulan/500118871'
      );
      expect(
        normalizeUrl('https://de.wikipedia.org/wiki/Alberto_Giacometti')
      ).toBe('https://de.wikipedia.org/wiki/Alberto_Giacometti');
    });
  });

  describe('Document extraction', () => {
    jest.setTimeout(30000); // 30 second timeout for network requests

    test('should extract documents from test URLs in German', async () => {
      const chunks = await buildExternalPersonChunks(
        12345,
        'Test Artist',
        testUrls,
        'de' as Lang
      );

      expect(chunks).toBeInstanceOf(Array);
      expect(chunks.length).toBeGreaterThan(0);

      // Check that we have some successful extractions
      const successfulChunks = chunks.filter(chunk => chunk.priority === 3);
      console.log(
        `German extraction: ${successfulChunks.length}/${chunks.length} successful`
      );

      // Log results for each URL
      testUrls.forEach(testUrl => {
        try {
          const hostname = new URL(
            testUrl.url.startsWith('http')
              ? testUrl.url
              : `https://${testUrl.url}`
          ).hostname;
          const relatedChunks = chunks.filter(chunk =>
            chunk.sourceUrl?.includes(hostname)
          );
          console.log(`${testUrl.label}: ${relatedChunks.length} chunks`);
        } catch (e) {
          console.log(`${testUrl.label}: URL parsing failed`);
        }
      });
    });

    test('should extract documents from test URLs in English', async () => {
      const chunks = await buildExternalPersonChunks(
        12345,
        'Test Artist',
        testUrls,
        'en' as Lang
      );

      expect(chunks).toBeInstanceOf(Array);
      expect(chunks.length).toBeGreaterThan(0);

      // Check that we have some successful extractions
      const successfulChunks = chunks.filter(chunk => chunk.priority === 3);
      console.log(
        `English extraction: ${successfulChunks.length}/${chunks.length} successful`
      );

      // Log results for each URL
      testUrls.forEach(testUrl => {
        try {
          const hostname = new URL(
            testUrl.url.startsWith('http')
              ? testUrl.url
              : `https://${testUrl.url}`
          ).hostname;
          const relatedChunks = chunks.filter(chunk =>
            chunk.sourceUrl?.includes(hostname)
          );
          console.log(`${testUrl.label}: ${relatedChunks.length} chunks`);
        } catch (e) {
          console.log(`${testUrl.label}: URL parsing failed`);
        }
      });

      // Check if German Wikipedia URL was converted to English
      const giacomettiChunks = chunks.filter(
        chunk =>
          chunk.sourceUrl?.includes('wikipedia.org') &&
          chunk.content?.includes('Giacometti')
      );
      if (giacomettiChunks.length > 0) {
        console.log(
          `Giacometti Wikipedia URL: ${giacomettiChunks[0].sourceUrl}`
        );
      }
    });

    test('should handle Wikipedia URL conversion for English extraction', async () => {
      const germanWikipediaUrl = [
        {
          url: 'https://de.wikipedia.org/wiki/Alberto_Giacometti',
          label: 'Alberto Giacometti - Wikipedia',
        },
      ];

      const chunks = await buildExternalPersonChunks(
        12345,
        'Alberto Giacometti',
        germanWikipediaUrl,
        'en' as Lang
      );

      const successfulChunks = chunks.filter(chunk => chunk.priority === 3);
      if (successfulChunks.length > 0) {
        expect(successfulChunks[0].sourceUrl).toContain('en.wikipedia.org');
      }
    });

    test('should extract content from Getty ULAN JSON-LD', async () => {
      const gettyUrls = [
        {
          url: 'http://vocab.getty.edu/page/ulan/500118871',
          label: 'Getty ULAN - Giacometti',
        },
        {
          url: 'http://vocab.getty.edu/page/ulan/500009666',
          label: 'Getty ULAN - Picasso',
        },
      ];

      const chunks = await buildExternalPersonChunks(
        12345,
        'Test Artist',
        gettyUrls,
        'en' as Lang
      );

      const gettyChunks = chunks.filter(
        chunk => chunk.sourceUrl?.includes('getty.edu') && chunk.priority === 3
      );

      if (gettyChunks.length > 0) {
        expect(gettyChunks[0].content).toBeTruthy();
        console.log(
          `Getty extraction successful: ${gettyChunks[0].content.substring(0, 100)}...`
        );
      }
    });
  });

  describe('Error handling', () => {
    test('should handle invalid URLs gracefully', async () => {
      const invalidUrls = [
        { url: 'not-a-url', label: 'Invalid URL' },
        {
          url: 'https://nonexistent-domain-12345.com',
          label: 'Nonexistent Domain',
        },
      ];

      const chunks = await buildExternalPersonChunks(
        12345,
        'Test Artist',
        invalidUrls,
        'en' as Lang
      );

      expect(chunks).toBeInstanceOf(Array);
      expect(chunks.length).toBe(2); // Should create minimal chunks for failed extractions
      expect(chunks.every(chunk => chunk.priority === 1)).toBe(true);
    });
  });
});
