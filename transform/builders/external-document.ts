/**
 * External content document builder - simplified extraction system
 */

import { scriptLogger } from '@/app/lib/logger';
import type { Lang } from '@/rag/types';
import { CheerioWebBaseLoader } from '@langchain/community/document_loaders/web/cheerio';
import { HtmlToTextTransformer } from '@langchain/community/document_transformers/html_to_text';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import memoize from 'lodash/memoize.js';
import isArray from 'lodash/isArray.js';
import isString from 'lodash/isString.js';
import chain from 'lodash/chain.js';
import escapeRegExp from 'lodash/escapeRegExp.js';
import type { InternalChunkDoc } from '../types';

// ============================================================================
// Types
// ============================================================================

type ExtractionResult =
  | { ok: true; text: string; meta?: Record<string, any> }
  | { ok: false; reason: string; meta?: Record<string, any> };

export interface ExternalUrl {
  url: string;
  label: string;
}

// ============================================================================
// Configuration
// ============================================================================

const htmlToText = new HtmlToTextTransformer();
const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 800,
  chunkOverlap: 100,
  separators: ['\n\n', '\n', '. ', ' ', ''],
});
const MIN_CONTENT_LENGTH = 100;

const getHeaders = memoize((lang: Lang) => ({
  'User-Agent': 'KHZ-RAG/1.0',
  Accept: 'text/html,application/xhtml+xml,application/ld+json,*/*;q=0.8',
  'Accept-Language':
    lang === 'de' ? 'de-CH,de;q=0.9,en;q=0.8' : 'en-US,en;q=0.9',
}));

// ============================================================================
// Core Functions
// ============================================================================

export function normalizeUrl(raw: string): string {
  try {
    const trimmed = raw.trim();
    const hasScheme = /^https?:\/\//i.test(trimmed);
    const u = new URL(hasScheme ? trimmed : `https://${trimmed}`);
    if (u.protocol === 'http:') u.protocol = 'https:';
    u.hash = '';
    return u.toString();
  } catch {
    return raw;
  }
}

function getSelector(url: string): string {
  const u = new URL(url);
  if (u.hostname.includes('wikipedia.org'))
    return 'main, .mw-content-ltr, .mw-parser-output';
  if (u.hostname.includes('vocab.getty.edu'))
    return 'main, .content, .article, #content, .record, .record-body';
  if (u.hostname.includes('sikart.ch') || u.hostname.includes('sik-isea.ch'))
    return 'main, .content, .biography, .person-info, .artist-info, .kuenstler-info';
  return 'main, article, .content, .entry-content, .biography, .person-info';
}

async function extractHtml(
  url: string,
  headers: Record<string, string>
): Promise<string> {
  const selector = getSelector(url);
  const loader = new CheerioWebBaseLoader(url, {
    selector: selector as any,
    timeout: 12000,
    headers,
  });
  const docs = await loader.load();
  const textDocs = await htmlToText.transformDocuments(docs);
  return textDocs
    .map((d: any) => d.pageContent)
    .join('\n\n')
    .trim();
}

async function extractJsonLd(
  url: string,
  headers: Record<string, string>
): Promise<string> {
  const res = await fetch(url, { headers, redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const data = await res.json();
  const graph = isArray(data['@graph']) ? data['@graph'] : [data];
  const node =
    graph.find((n: any) => n._label || n.prefLabel || n.name) ?? graph[0];

  if (!node) throw new Error('No content found');

  const firstOf = (...vals: any[]) => vals.find(v => isString(v) && v.trim());
  const name = firstOf(node._label, node.prefLabel, node.name);
  const bio = firstOf(node.biographyNote, node.scopeNote, node.description);
  const aka = chain(node.identified_by || [])
    .filter((x: any) => x?.type === 'Name' && x.content && x.content !== name)
    .map('content')
    .take(5)
    .value();

  return chain([
    name,
    bio,
    aka.length ? `Also known as: ${aka.join(', ')}` : '',
  ])
    .filter(Boolean)
    .join('\n\n')
    .trim()
    .value();
}

function stripWikiNoise(text: string): string {
  const noise = [
    'Navigation',
    'Search',
    'Tools',
    'Print',
    'Export',
    'Cite',
    'Jump to navigation',
    'Jump to search',
  ];
  const regex = new RegExp(`\\b(${noise.map(escapeRegExp).join('|')})\\b`);
  return text
    .split('\n')
    .filter(l => l.trim() && !regex.test(l))
    .join('\n')
    .trim();
}

async function extractContent(
  url: string,
  lang: Lang
): Promise<ExtractionResult> {
  const norm = normalizeUrl(url);
  const headers = getHeaders(lang);

  try {
    // Try JSON-LD for Getty URLs
    if (norm.includes('vocab.getty.edu') && norm.includes('/ulan/')) {
      const jsonldUrl =
        norm.replace('/page/ulan/', '/ulan/').replace(/\/?$/, '') + '.jsonld';
      const text = await extractJsonLd(jsonldUrl, headers);
      if (text.length >= MIN_CONTENT_LENGTH) {
        return {
          ok: true,
          text,
          meta: { strategy: 'jsonld', url: norm, bytes: text.length },
        };
      }
    }

    // Try HTML extraction
    const text = await extractHtml(norm, headers);
    const cleanText = norm.includes('wikipedia.org')
      ? stripWikiNoise(text)
      : text;

    if (cleanText.length >= MIN_CONTENT_LENGTH) {
      return {
        ok: true,
        text: cleanText,
        meta: { strategy: 'html', url: norm, bytes: cleanText.length },
      };
    }

    return {
      ok: false,
      reason: 'content-too-short',
      meta: { url: norm, bytes: cleanText.length },
    };
  } catch (e: any) {
    return {
      ok: false,
      reason: `extraction-failed: ${String(e).slice(0, 100)}`,
      meta: { url: norm },
    };
  }
}

function convertWikipediaUrl(url: string, lang: Lang): string {
  if (lang === 'en' && url.includes('de.wikipedia.org')) {
    return url.replace('de.wikipedia.org', 'en.wikipedia.org');
  }
  return url;
}

function getSourceType(
  url: string
): 'wikipedia' | 'gnd' | 'ulan' | 'sikart' | 'other' {
  try {
    const u = new URL(url);
    if (u.hostname.includes('wikipedia.org')) return 'wikipedia';
    if (u.hostname.includes('gnd.net')) return 'gnd';
    if (u.hostname.includes('getty.edu') && u.pathname.includes('/ulan/'))
      return 'ulan';
    if (u.hostname.includes('sikart.ch') || u.hostname.includes('sik-isea.ch'))
      return 'sikart';
    return 'other';
  } catch {
    return 'other';
  }
}

// ============================================================================
// Main Function
// ============================================================================

export async function buildExternalPersonChunks(
  personId: number,
  personName: string,
  externalUrls: ExternalUrl[],
  lang: Lang
): Promise<InternalChunkDoc[]> {
  const chunks: InternalChunkDoc[] = [];

  for (const { url, label } of externalUrls) {
    try {
      let result = await extractContent(url, lang);

      // Try English Wikipedia if original failed and targeting English
      if (!result.ok && lang === 'en' && url.includes('de.wikipedia.org')) {
        const enUrl = convertWikipediaUrl(url, lang);
        result = await extractContent(enUrl, lang);
      }

      if (result.ok && result.text) {
        // Successful extraction
        const content = `${personName} - ${label}: ${result.text}`;
        const meta = {
          personId: String(personId),
          personName,
          sourceType: getSourceType(result.meta?.url || url),
          sourceUrl: result.meta?.url || url,
          extractedAt: new Date().toISOString(),
          label,
          strategy: result.meta?.strategy,
          bytes: result.meta?.bytes,
        };

        const docs = await splitter.createDocuments([content], [meta]);

        docs.forEach(doc => {
          chunks.push({
            content: doc.pageContent,
            section: 'bio',
            priority: 3,
            sourceType: doc.metadata.sourceType,
            sourceUrl: doc.metadata.sourceUrl,
            extractedAt: new Date(doc.metadata.extractedAt),
            entities: [doc.metadata.personName],
          });
        });

        scriptLogger.info(
          `Extracted ${result.text.length} chars from ${url} → ${docs.length} chunks`
        );
      } else {
        // Failed extraction - create minimal link chunk
        chunks.push({
          content: `${personName} – ${label}: External reference at ${url}`,
          section: 'bio',
          priority: 1,
          sourceType: getSourceType(url),
          sourceUrl: url,
          extractedAt: new Date(),
          entities: [personName],
        });

        scriptLogger.warn(
          `Failed to extract from ${url}: ${result.ok ? 'Unknown error' : result.reason}`
        );
      }
    } catch (error) {
      // Processing error - create minimal link chunk
      chunks.push({
        content: `${personName} – ${label}: External reference at ${url}`,
        section: 'bio',
        priority: 1,
        sourceType: getSourceType(url),
        sourceUrl: url,
        extractedAt: new Date(),
        entities: [personName],
      });

      scriptLogger.error(`Error processing ${url}: ${String(error)}`);
    }
  }

  scriptLogger.info(
    `Generated ${chunks.length} external chunks for ${personName}`
  );
  return chunks;
}
