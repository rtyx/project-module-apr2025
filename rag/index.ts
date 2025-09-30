/**
 * Main RAG (Retrieval-Augmented Generation) Engine
 *
 * This module provides the core RAG functionality for the Kunsthaus Zürich collection,
 * combining hybrid search (vector + lexical) with LLM-based answer synthesis.
 *
 * Key components:
 * - Hybrid search across artwork, person, and external documents
 * - Query classification and enhancement
 * - Context selection and token budget management
 * - LLM conversation chains with message history
 * - Citation extraction and filtering
 * - Embedding caching for performance
 *
 * The system supports both artwork-specific and person-specific contexts,
 * with automatic query rewriting and metadata injection.
 *
 * @module RAG
 */

import 'dotenv/config';

import { ragLogger } from '@/app/lib/logger';
import { hybridSearch } from '@/rag/stores/es';

import { selectContext } from './synthesize/select';
import type { Lang } from './types';

import { InMemoryChatMessageHistory } from '@langchain/core/chat_history';
import { Document } from '@langchain/core/documents';
import {
  ChatPromptTemplate,
  HumanMessagePromptTemplate,
  SystemMessagePromptTemplate,
} from '@langchain/core/prompts';
import { RunnableWithMessageHistory } from '@langchain/core/runnables';

import { ChatOpenAI, OpenAIEmbeddings as LCOpenAIEmbeddings } from '@langchain/openai';

import { formatContext, sanitizeQuestion, systemPrompt, userPrompt } from '@/prompts';

const RAG_DEBUG = process.env.RAG_DEBUG === '1';

// Embedding cache to avoid regenerating the same embeddings
const embeddingCache = new Map<string, number[]>();
const CACHE_MAX_SIZE = 1000;

/**
 * Get cached embedding for query with LRU eviction
 *
 * Maintains an in-memory cache of embeddings to avoid redundant API calls.
 * Uses simple LRU eviction when cache reaches maximum size.
 *
 * @param query - Query string to embed
 * @param embeddings - OpenAI embeddings client
 * @returns Promise<number[]> - Embedding vector
 */
function getCachedEmbedding(query: string, embeddings: LCOpenAIEmbeddings): Promise<number[]> {
  const cacheKey = query.toLowerCase().trim();

  if (embeddingCache.has(cacheKey)) {
    if (RAG_DEBUG) {
      ragLogger.debug({ query: cacheKey }, 'Using cached embedding');
    }
    return Promise.resolve(embeddingCache.get(cacheKey)!);
  }

  // If cache is full, remove oldest entries (simple LRU)
  if (embeddingCache.size >= CACHE_MAX_SIZE) {
    const firstKey = embeddingCache.keys().next().value;
    if (firstKey) {
      embeddingCache.delete(firstKey);
    }
  }

  return embeddings.embedQuery(query).then(embedding => {
    embeddingCache.set(cacheKey, embedding);
    if (RAG_DEBUG) {
      ragLogger.debug({ query: cacheKey, cacheSize: embeddingCache.size }, 'Cached new embedding');
    }
    return embedding;
  });
}

const histories = new Map<string, InMemoryChatMessageHistory>();

function createRunnableChain(
  llm: ChatOpenAI,
  lang: Lang,
  currentArtwork?: any,
  currentPerson?: any
): RunnableWithMessageHistory<any, any> {
  const prompt = ChatPromptTemplate.fromMessages([
    SystemMessagePromptTemplate.fromTemplate(systemPrompt(lang, currentArtwork, currentPerson)),
    HumanMessagePromptTemplate.fromTemplate('{user}'),
  ]);

  const chain = prompt.pipe(llm);

  return new RunnableWithMessageHistory({
    runnable: chain,
    getMessageHistory: async (sessionId: string) => {
      let h = histories.get(sessionId);
      if (!h) {
        h = new InMemoryChatMessageHistory();
        histories.set(sessionId, h);
      }
      return h;
    },
    inputMessagesKey: 'user',
    historyMessagesKey: 'history',
  });
}

/**
 * Parameters for RAG answer generation
 */
export type AnswerParams = {
  /** User query string */
  q: string;
  /** Language code ("en" | "de") */
  lang?: Lang;
  /** Number of search results to retrieve and fuse */
  k?: number;
  /** Maximum tokens to use for context (budget management) */
  maxContextTokens?: number;
  /** Elasticsearch filters: { lang, type, sourceId, onView, category } */
  filters?: Record<string, any>;
  /** Documents to always include in context (high priority) */
  pinned?: any[];
  /** Previous conversation messages for context */
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  /** Current artwork context for artwork-specific queries */
  currentArtwork?: {
    id: number;
    title?: string;
    artist?: string;
    metadata?: string;
  };
  /** Current person context for person-specific queries */
  currentPerson?: {
    id: number;
    name?: string;
    dates?: string;
    metadata?: string;
  };
};

/**
 * Determine the appropriate answer mode based on query characteristics
 *
 * Analyzes the query to determine whether to provide:
 * - 'value': Single property answers (dimensions, date, etc.)
 * - 'brief': Short 1-2 sentence responses
 * - 'rich': Detailed 2-4 sentence responses with context
 *
 * @param q - User query string
 * @returns Answer mode for response length guidance
 */
function answerMode(q: string): 'value' | 'brief' | 'rich' {
  const s = q.toLowerCase().trim();
  // Detect complex questions first
  if (
    /\b(what\b.*(about|depict|mean|signify|context)|why\b|how\b.*(relate|develop|choose|chosen))\b/.test(
      s
    )
  ) {
    return 'rich';
  }
  // Then detect single-property value queries
  if (
    /(^|\s)(what\s*(is|are)\b)?\s*\b(technique|medium|material|dimensions?|size|date|year|on\s*(display|view)|where\b.*(exhibit|display|find|located|location|room))\b/.test(
      s
    )
  ) {
    return 'value';
  }
  if (s.length > 80) return 'rich';
  return 'brief';
}

/**
 * Result structure for RAG answer generation
 */
export type AnswerResult = {
  /** Generated answer text */
  answer: string;
  /** Source citations referenced in the answer */
  citations: Array<{
    /** Citation number for reference */
    n: number;
    /** Unique document ID */
    id: string;
    /** Document type */
    type: 'artwork' | 'person' | 'external';
    /** Source entity ID */
    sourceId: number;
    /** Language code */
    lang: Lang;
    /** Document title */
    title?: string;
    /** Search relevance score */
    score?: number;
    /** External source type */
    sourceType?: 'wikipedia' | 'gnd' | 'ulan' | 'other';
    /** External source URL */
    sourceUrl?: string;
    /** When external content was extracted */
    extractedAt?: Date;
  }>;
  /** Metadata about the generation process */
  used: {
    /** Language used */
    lang: Lang;
    /** Number of documents retrieved */
    k: number;
    /** Context token budget */
    ctxBudget: number;
    /** Recall parameter used */
    recall: number;
    /** LLM model used */
    model: string;
  };
};

/**
 * Main RAG answer generation function
 *
 * Orchestrates the complete RAG pipeline:
 * 1. Query analysis and enhancement
 * 2. Embedding generation with caching
 * 3. Hybrid search across document collections
 * 4. Context selection and token budget management
 * 5. LLM answer synthesis with conversation history
 * 6. Citation extraction and filtering
 *
 * @param params - Complete parameter set for RAG generation
 * @returns Promise<AnswerResult> - Generated answer with citations and metadata
 *
 * @example
 * ```typescript
 * const result = await answerRag({
 *   q: "What technique did Van Gogh use in this painting?",
 *   lang: "en",
 *   currentArtwork: { id: 123, title: "Sunflowers", artist: "Van Gogh" },
 *   k: 16,
 *   maxContextTokens: 4000
 * });
 * ```
 */
export async function answerRag(params: AnswerParams): Promise<AnswerResult> {
  const q = sanitizeQuestion(params.q || '');
  if (!q) throw new Error('Empty query');

  const config = buildRagConfig(params);
  const llm = createLLM();
  const embeddings = createEmbeddings();

  const searchQuery = enhanceQuery(q, params);
  const queryEmbedding = await getCachedEmbedding(searchQuery, embeddings);
  const searchResults = await performSearch(searchQuery, queryEmbedding, config);

  const documents = convertSearchResults(searchResults);
  const fused = normalizeDocuments(documents);
  const scoped = applyFilters(fused, params);
  const pool = buildDocumentPool(scoped, fused, params);
  const ctxDocs = selectContext(pool, config.ctxBudget);

  const { formatted, citations } = formatContextSafely(ctxDocs);
  const contextWithMeta = formatted;

  if (ctxDocs.length === 0) {
    return createEmptyResponse(config);
  }

  const conversationContext = buildConversationContext(q, config.lengthHint, params.history);
  const usr = userPrompt(conversationContext, contextWithMeta);

  const runnable = createRunnableChain(
    llm,
    config.lang,
    params.currentArtwork,
    params.currentPerson
  );
  const sessionId = `khz:${config.lang}:${params.currentArtwork?.id ?? 'generic'}`;
  const response = await runnable.invoke({ user: usr }, { configurable: { sessionId } });

  const answer = String(response.content ?? '');
  const referencedCitations = filterReferencedCitations(answer, citations);

  return {
    answer,
    citations: referencedCitations,
    used: {
      lang: config.lang,
      k: config.k,
      ctxBudget: config.ctxBudget,
      recall: config.recall,
      model: process.env.LLM_MODEL || 'gpt-4o-mini',
    },
  };
}

interface RagConfig {
  lang: Lang;
  k: number;
  recall: number;
  ctxBudget: number;
  lengthHint: string;
  filters: Record<string, any>;
}

function buildRagConfig(params: AnswerParams): RagConfig {
  const mode = answerMode(params.q || '');

  let lengthHint: string;
  if (mode === 'value') {
    lengthHint = 'Return only the value, no extra words.';
  } else if (mode === 'brief') {
    lengthHint = 'Answer in 1–2 natural sentences.';
  } else {
    lengthHint =
      'Answer in 2–4 compact sentences using the description plus any clearly relevant facts.';
  }

  const lang = params.lang === 'de' ? 'de' : 'en';
  const defaultK = Number(process.env.RAG_DEFAULT_K || 12);
  const k = Number.isFinite(params.k)
    ? Math.max(8, Math.min(24, params.k as number))
    : Math.max(8, Math.min(24, defaultK));

  const defaultCtx = Number(process.env.RAG_DEFAULT_CTX || 2500);
  const ctxBudget = Number.isFinite(params.maxContextTokens)
    ? Math.max(1200, Math.min(7000, params.maxContextTokens as number))
    : Math.max(1200, Math.min(7000, defaultCtx));

  const filters: Record<string, any> = { ...(params.filters || {}) };
  if (!filters.lang) filters.lang = lang;

  return { lang, k, recall: 20, ctxBudget, lengthHint, filters };
}

function createLLM(): ChatOpenAI {
  return new ChatOpenAI({
    model: process.env.LLM_MODEL || 'gpt-4o-mini',
    temperature: 0.1,
    maxTokens: Number(process.env.LLM_MAX_OUTPUT_TOKENS || 512),
  });
}

function createEmbeddings(): LCOpenAIEmbeddings {
  return new LCOpenAIEmbeddings({
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.EMBED_MODEL || 'text-embedding-3-small',
  });
}

function enhanceQuery(q: string, params: AnswerParams): string {
  let searchQuery = q;
  if (/\b(what.*about|describe|tell.*about)\b/i.test(q) && params.currentArtwork) {
    searchQuery = `${q} ${params.currentArtwork.title} ${params.currentArtwork.artist} artwork description`;
  }

  if (RAG_DEBUG) {
    ragLogger.debug({ original: q, enhanced: searchQuery }, 'Query enhancement');
  }

  return searchQuery;
}

async function performSearch(searchQuery: string, queryEmbedding: number[], config: RagConfig) {
  const searchResults = await hybridSearch(
    searchQuery,
    queryEmbedding,
    config.recall,
    config.filters,
    {
      vectorWeight: 0.6,
      lexicalWeight: 0.4,
      maxResults: config.recall,
    }
  );

  if (RAG_DEBUG) {
    const peek =
      searchResults
        ?.slice(0, 5)
        .map(x => {
          const sc = Number(x.score);
          const scTxt = Number.isFinite(sc) ? sc.toFixed(3) : 'n/a';
          return `${x.src?.type}:${x.src?.sourceId}:${x.src?.section} score=${scTxt}`;
        })
        .join(' | ') || 'no hits';
    const externalCount = searchResults.filter(d => d.src?.type === 'external').length;
    ragLogger.debug({ hybridTop: peek }, 'hybrid search top results');
    ragLogger.debug({ externalCount }, 'external document count in search results');
  }

  return searchResults;
}

function convertSearchResults(searchResults: any[]) {
  return searchResults.map(
    result =>
      new Document({
        pageContent: result.src?.chunk || '',
        metadata: {
          id: result.id,
          type: result.src?.type,
          sourceId: result.src?.sourceId,
          lang: result.src?.lang,
          title: result.src?.title,
          section: result.src?.section,
          _score: result.score,
          onView: result.src?.onView,
          personSort: result.src?.personSort,
          categories: result.src?.categories,
          systematics: result.src?.systematics,
          sourceType: result.src?.sourceType,
          sourceUrl: result.src?.sourceUrl,
          extractedAt: result.src?.extractedAt,
          artworkIds: result.src?.artworkIds,
          personIds: result.src?.personIds,
        },
      })
  );
}

function normalizeDocuments(documents: Document[]) {
  return documents.map(doc => {
    const md: any = doc.metadata || {};

    // Extract sourceId from artworkIds or personIds arrays
    let sourceId = md.sourceId;
    if (!sourceId) {
      if (md.type === 'artwork' && md.artworkIds && md.artworkIds.length > 0) {
        sourceId = md.artworkIds[0]; // Use first artwork ID
      } else if (md.type === 'person' && md.personIds && md.personIds.length > 0) {
        sourceId = md.personIds[0]; // Use first person ID
      } else if (md.id) {
        // Fallback: try to extract ID from document ID pattern: "artwork-123-en-section-0"
        const idMatch = md.id.match(/^(artwork|person|external)-(\d+)-/);
        if (idMatch) {
          sourceId = parseInt(idMatch[2], 10);
        }
      }
    }

    return {
      id: md.id,
      type: md.type,
      sourceId: sourceId || 0,
      lang: md.lang,
      title: md.title,
      section: md.section,
      chunk: doc.pageContent,
      score: Number(md._score || 0),
      metadata: {
        onView: md.onView,
        personSort: md.personSort,
        categories: md.categories,
        systematics: md.systematics,
        sourceType: md.sourceType,
        sourceUrl: md.sourceUrl,
        extractedAt: md.extractedAt,
      },
    };
  });
}

function applyFilters(fused: any[], params: AnswerParams) {
  let allowedTypes: Set<string> | null = null;
  if (params.filters?.type) {
    allowedTypes = Array.isArray(params.filters.type)
      ? new Set(params.filters.type)
      : new Set([params.filters.type]);
  }

  let allowedIds: Set<number> | null = null;
  if (params.filters?.sourceId) {
    const ids = Array.isArray(params.filters.sourceId)
      ? params.filters.sourceId.map((x: any) => Number(x))
      : [Number(params.filters.sourceId)];
    allowedIds = new Set(ids);
  }

  const boostedFused = fused.map(d => {
    if (d.type === 'external') {
      return { ...d, score: d.score * 1.2 };
    }
    return d;
  });

  const scoped = boostedFused.filter(d => {
    const okType = allowedTypes ? allowedTypes.has(d.type) : true;
    const okId = allowedIds ? allowedIds.has(Number(d.sourceId)) : true;
    return okType && okId;
  });

  if (RAG_DEBUG) {
    ragLogger.debug(
      {
        scopedPool: scoped
          .map(d => `${d.type}:${d.sourceId}:${d.section}`)
          .slice(0, 10)
          .join(' | '),
        totalScoped: scoped.length,
      },
      'scoped pool'
    );
  }

  return scoped;
}

function buildDocumentPool(scoped: any[], fused: any[], params: AnswerParams) {
  const basePool = scoped.length ? scoped : fused;
  const pinned = (params.pinned ?? []).map((src: any) => ({
    id: src.id,
    type: src.type,
    sourceId: src.sourceId,
    lang: src.lang,
    title: src.title,
    section: src.section,
    chunk: src.chunk,
    score: 1e9,
    metadata: src,
  }));
  const seenKey = new Set(pinned.map(d => `${d.type}:${d.sourceId}:${d.section}`));
  return [...pinned, ...basePool.filter(d => !seenKey.has(`${d.type}:${d.sourceId}:${d.section}`))];
}

function formatContextSafely(ctxDocs: any[]) {
  let formatted = '';
  let citations: any[] = [];
  try {
    const fc = formatContext(ctxDocs);
    formatted = fc.formatted;
    citations = fc.citations as any[];
  } catch {
    // ignore format errors here; they will surface in below logic if used
  }
  return { formatted, citations };
}

function buildConversationContext(
  q: string,
  lengthHint: string,
  history?: Array<{ role: 'user' | 'assistant'; content: string }>
) {
  if (history && history.length > 0) {
    const historyText = history.map(t => `${t.role}: ${t.content}`).join('\n');
    return `Previous conversation:\n${historyText}\n\nCurrent question: ${q}\n\nLength: ${lengthHint}`;
  }
  return `${q}\n\nLength: ${lengthHint}`;
}

function createEmptyResponse(config: RagConfig): AnswerResult {
  return {
    answer:
      config.lang === 'de'
        ? 'Ich finde dazu in diesem Korpus keine ausreichenden Informationen.'
        : "I don't have enough information in the corpus to answer that.",
    citations: [],
    used: {
      lang: config.lang,
      k: config.k,
      ctxBudget: config.ctxBudget,
      recall: config.recall,
      model: process.env.LLM_MODEL || 'gpt-4o-mini',
    },
  };
}

function filterReferencedCitations(
  answer: string,
  allCitations: Array<{
    n: number;
    id: string;
    type: 'artwork' | 'person' | 'external';
    sourceId: number;
    lang: Lang;
    title?: string;
    score?: number;
    sourceType?: 'wikipedia' | 'gnd' | 'ulan' | 'other';
    sourceUrl?: string;
    extractedAt?: Date;
  }>
): typeof allCitations {
  const referencedNumbers = new Set<number>();
  const citationMatches = answer.match(/\[(\d+)\]/g);
  if (citationMatches) {
    for (const match of citationMatches) {
      const num = parseInt(match.slice(1, -1), 10);
      if (!isNaN(num)) referencedNumbers.add(num);
    }
  }
  if (referencedNumbers.size === 0) return [];
  return allCitations.filter(c => referencedNumbers.has(c.n));
}
