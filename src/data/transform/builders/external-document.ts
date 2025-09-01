/**
 * External content document builder using LangChain document loaders
 */

import { scriptLogger } from '@/app/lib/logger';
import type { Lang } from '@/src/rag/types';
import { Document } from 'langchain/document';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { DOC_BUILD_CONFIG } from '../../config';
import type { InternalChunkDoc } from '../../types';

// ============================================================================
// Global Text Splitter Configuration (for external content)
// ============================================================================

/**
 * Text splitter specifically configured for external content with smaller chunks
 * to handle potentially noisy web content better.
 */
const externalTextSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 800,
  chunkOverlap: 100,
  separators: DOC_BUILD_CONFIG.TEXT_SPLITTER.SEPARATORS,
});

export interface ExternalUrl {
  url: string;
  label: string;
}

export interface DocumentExtractor {
  canHandle(url: string): boolean;
  extract(url: string, lang: Lang): Promise<string | null>;
}

/**
 * Wikipedia extractor using Wikipedia API with improved error handling
 */
export class WikipediaExtractor implements DocumentExtractor {
  private readonly rateLimiter = new Map<string, number>();
  private readonly RATE_LIMIT_MS = 1000; // 1 second between requests

  canHandle(url: string): boolean {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.includes('wikipedia.org');
    } catch {
      return false;
    }
  }

  async extract(url: string, lang: Lang): Promise<string | null> {
    try {
      // Rate limiting
      await this.enforceRateLimit(url);

      const title = this.extractPageTitle(url);
      if (!title) {
        scriptLogger.warn(`Could not extract page title from URL: ${url}`);
        return null;
      }

      scriptLogger.debug(`Extracting Wikipedia content for title: "${title}"`);

      // Use Wikipedia API for full page content
      const apiUrl = `https://${lang}.wikipedia.org/api/rest_v1/page/html/${encodeURIComponent(title)}`;
      
      const response = await fetch(apiUrl, {
        headers: {
          'User-Agent': 'RAG-Pipeline/1.0 (educational use)',
          'Accept': 'text/html',
        },
      });

      if (!response.ok) {
        scriptLogger.warn(`Wikipedia API failed for ${title}: ${response.status} - URL: ${apiUrl}`);
        return null;
      }

      const htmlContent = await response.text();
      
      // Extract clean text content from HTML
      return this.extractTextFromHtml(htmlContent);
    } catch (error) {
      scriptLogger.error(`Wikipedia extraction failed for ${url}: ${String(error)}`);
      return null;
    }
  }

  private async enforceRateLimit(url: string): Promise<void> {
    const domain = new URL(url).hostname;
    const lastRequest = this.rateLimiter.get(domain) || 0;
    const now = Date.now();
    
    if (now - lastRequest < this.RATE_LIMIT_MS) {
      const delay = this.RATE_LIMIT_MS - (now - lastRequest);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
    
    this.rateLimiter.set(domain, Date.now());
  }

  private extractPageTitle(url: string): string | null {
    try {
      const urlObj = new URL(url);
      const pathSegments = urlObj.pathname.split('/');
      const wikiIndex = pathSegments.findIndex(segment => segment === 'wiki');
      
      if (wikiIndex !== -1 && wikiIndex + 1 < pathSegments.length) {
        return decodeURIComponent(pathSegments[wikiIndex + 1]);
      }
      
      return null;
    } catch {
      return null;
    }
  }

  private extractTextFromHtml(html: string): string {
    // Remove HTML tags and extract meaningful content
    let text = html
      // Remove script and style tags
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      // Remove HTML tags
      .replace(/<[^>]+>/g, ' ')
      // Remove extra whitespace
      .replace(/\s+/g, ' ')
      // Remove special characters and entities
      .replace(/&[a-zA-Z]+;/g, ' ')
      .replace(/&[#\d]+;/g, ' ')
      // Clean up multiple spaces and newlines
      .replace(/\n\s*\n/g, '\n')
      .replace(/\s+/g, ' ')
      .trim();

    // Remove common Wikipedia navigation elements and metadata
    const lines = text.split('\n').filter(line => {
      const trimmed = line.trim();
      // Skip empty lines, navigation text, and metadata
      return trimmed.length > 0 && 
             !trimmed.includes('Navigation') &&
             !trimmed.includes('Suche') &&
             !trimmed.includes('Search') &&
             !trimmed.includes('Tools') &&
             !trimmed.includes('Werkzeuge') &&
             !trimmed.includes('Print') &&
             !trimmed.includes('Drucken') &&
             !trimmed.includes('Export') &&
             !trimmed.includes('Exportieren') &&
             !trimmed.includes('Cite') &&
             !trimmed.includes('Zitieren') &&
             !trimmed.includes('Permanent link') &&
             !trimmed.includes('Permanenter Link') &&
             !trimmed.includes('Page information') &&
             !trimmed.includes('Seiteninformationen') &&
             !trimmed.includes('Wikidata item') &&
             !trimmed.includes('Wikidata-Element') &&
             !trimmed.includes('Cite this page') &&
             !trimmed.includes('Diese Seite zitieren');
    });

    return lines.join('\n');
  }
}

/**
 * General web page extractor using fetch and basic HTML parsing
 */
export class WebPageExtractor implements DocumentExtractor {
  canHandle(url: string): boolean {
    try {
      const urlObj = new URL(url);
      // Handle most HTTP/HTTPS URLs, excluding Wikipedia (handled separately)
      return (urlObj.protocol === 'http:' || urlObj.protocol === 'https:') && 
             !urlObj.hostname.includes('wikipedia.org');
    } catch {
      return false;
    }
  }

  async extract(url: string, lang: Lang): Promise<string | null> {
    try {
      scriptLogger.debug(`Extracting web page content from: ${url}`);

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'RAG-Pipeline/1.0 (educational use)',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': lang === 'de' ? 'de-DE,de;q=0.9,en;q=0.8' : 'en-US,en;q=0.9',
        },
      });

      if (!response.ok) {
        scriptLogger.warn(`Failed to fetch URL: ${url} - Status: ${response.status}`);
        return null;
      }

      const htmlContent = await response.text();
      return this.extractTextFromHtml(htmlContent);
    } catch (error) {
      scriptLogger.error(`Web page extraction failed for ${url}: ${String(error)}`);
      return null;
    }
  }

  private extractTextFromHtml(html: string): string {
    // Basic HTML to text conversion
    let text = html
      // Remove script and style tags
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      // Remove HTML tags
      .replace(/<[^>]+>/g, ' ')
      // Remove extra whitespace
      .replace(/\s+/g, ' ')
      // Remove special characters and entities
      .replace(/&[a-zA-Z]+;/g, ' ')
      .replace(/&[#\d]+;/g, ' ')
      // Clean up multiple spaces and newlines
      .replace(/\n\s*\n/g, '\n')
      .replace(/\s+/g, ' ')
      .trim();

    return text;
  }
}

/**
 * Document extraction manager that routes URLs to appropriate extractors
 */
export class DocumentExtractionManager {
  private extractors: DocumentExtractor[];

  constructor() {
    this.extractors = [
      new WikipediaExtractor(),
      new WebPageExtractor(),
    ];
  }

  async extractContent(url: string, lang: Lang): Promise<string | null> {
    const extractor = this.extractors.find(ext => ext.canHandle(url));
    
    if (!extractor) {
      scriptLogger.warn(`No extractor found for URL: ${url}`);
      return null;
    }

    return await extractor.extract(url, lang);
  }

  addExtractor(extractor: DocumentExtractor): void {
    this.extractors.unshift(extractor); // Add to beginning for priority
  }
}

/**
 * Build external content chunks for a person using LangChain document loaders
 */
export async function buildExternalPersonChunks(
  personId: number,
  personName: string,
  externalUrls: ExternalUrl[],
  lang: Lang
): Promise<InternalChunkDoc[]> {
  const chunks: InternalChunkDoc[] = [];
  const extractionManager = new DocumentExtractionManager();

  for (const { url, label } of externalUrls) {
    try {
      scriptLogger.debug(`Processing external URL: ${url} (${label})`);
      
      const content = await extractionManager.extractContent(url, lang);
      if (!content) {
        scriptLogger.debug(`No content extracted from: ${url}`);
        continue;
      }

      // Create context-rich content for better RAG performance
      const contextualContent = `${personName} - ${label}: ${content}`;
      
      // Create LangChain Document with metadata
      const document = new Document({
        pageContent: contextualContent,
        metadata: {
          personId: personId.toString(),
          personName,
          sourceType: determineSourceType(url),
          sourceUrl: url,
          extractedAt: new Date().toISOString(),
          label,
        },
      });

      // Use global external text splitter for consistency
      const splitDocs = await externalTextSplitter.splitDocuments([document]);

      scriptLogger.debug(`Generated ${splitDocs.length} chunks from ${url} (content length: ${content.length})`);
      
      // Convert to InternalChunkDoc format
      splitDocs.forEach((doc, index) => {
        chunks.push({
          content: doc.pageContent,
          section: 'bio',
          priority: 3, // Lower priority than internal content
          sourceType: doc.metadata.sourceType,
          sourceUrl: doc.metadata.sourceUrl,
          extractedAt: new Date(doc.metadata.extractedAt),
          entities: [doc.metadata.personName],
        });
      });
    } catch (error) {
      scriptLogger.error(`Failed to process external URL ${url}: ${String(error)}`);
    }
  }

  scriptLogger.info(`Generated ${chunks.length} total external chunks for ${personName}`);
  return chunks;
}

/**
 * Determine the source type based on the URL
 */
function determineSourceType(url: string): 'wikipedia' | 'gnd' | 'ulan' | 'other' {
  try {
    const urlObj = new URL(url);
    if (urlObj.hostname.includes('wikipedia.org')) return 'wikipedia';
    if (urlObj.hostname.includes('gnd.net')) return 'gnd';
    if (urlObj.hostname.includes('ulan')) return 'ulan';
    return 'other';
  } catch {
    return 'other';
  }
}