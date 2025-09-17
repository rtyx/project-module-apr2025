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

import {
  ChatOpenAI,
  OpenAIEmbeddings as LCOpenAIEmbeddings,
} from '@langchain/openai';

import {
  formatContext,
  sanitizeQuestion,
  systemPrompt,
  userPrompt,
} from '../prompts';

const RAG_DEBUG = process.env.RAG_DEBUG === '1';

// Embedding cache to avoid regenerating the same embeddings
const embeddingCache = new Map<string, number[]>();
const CACHE_MAX_SIZE = 1000;

// Simple embedding cache with LRU eviction
function getCachedEmbedding(
  query: string,
  embeddings: LCOpenAIEmbeddings
): Promise<number[]> {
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
      ragLogger.debug(
        { query: cacheKey, cacheSize: embeddingCache.size },
        'Cached new embedding'
      );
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
    SystemMessagePromptTemplate.fromTemplate(
      systemPrompt(lang, currentArtwork, currentPerson)
    ),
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

export type AnswerParams = {
  q: string;
  lang?: Lang; // "en" | "de"
  k?: number; // results to fuse
  maxContextTokens?: number; // budget for context packing
  filters?: Record<string, any>; // ES filters: { lang, type, sourceId, onView, category }
  pinned?: any[]; // pinned documents to always include in context
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  metaNote?: string;
  currentArtwork?: {
    id: number;
    title?: string;
    artist?: string;
    metadata?: string;
  };
  currentPerson?: {
    id: number;
    name?: string;
    dates?: string;
    metadata?: string;
  };
};

function answerMode(q: string): 'value' | 'brief' | 'rich' {
  const s = q.toLowerCase().trim();
  if (
    /\b(technique|medium|material|dimensions?|size|date|year|on\s*(display|view)|where\b.*(exhibit|display|find|located|location|room))\b/.test(
      s
    )
  )
    return 'value';
  if (
    /\b(what\b.*(about|depict|mean|signify|context)|why\b|how\b.*(relate|develop))\b/.test(
      s
    )
  )
    return 'rich';
  if (s.length > 80) return 'rich';
  return 'brief';
}

export type AnswerResult = {
  answer: string;
  citations: Array<{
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
  }>;
  used: {
    lang: Lang;
    k: number;
    ctxBudget: number;
    recall: number;
    model: string;
  };
};

export async function answerRag(params: AnswerParams): Promise<AnswerResult> {
  const q = sanitizeQuestion(params.q || '');
  if (!q) throw new Error('Empty query');

  const mode = answerMode(q);
  const lengthHint =
    mode === 'value'
      ? 'Return only the value, no extra words.'
      : mode === 'brief'
        ? 'Answer in 1–2 natural sentences.'
        : 'Answer in 2–4 compact sentences using the description plus any clearly relevant facts.';

  const lang = params.lang === 'de' ? 'de' : 'en';
  const k = Number.isFinite(params.k)
    ? Math.max(8, Math.min(24, params.k as number))
    : 16;
  const recall = 20; // Slightly higher recall for better coverage
  const ctxBudget = Number.isFinite(params.maxContextTokens)
    ? Math.max(1200, Math.min(7000, params.maxContextTokens as number))
    : 4000; // Increased context budget for better answers

  const filters: Record<string, any> = { ...(params.filters || {}) };
  if (!filters.lang) filters.lang = lang;

  // shared LLM + embeddings
  const llm = new ChatOpenAI({
    model: process.env.LLM_MODEL || 'gpt-4o-mini',
    temperature: 0.1,
    maxTokens: Number(process.env.LLM_MAX_OUTPUT_TOKENS || 512),
  });

  const embeddings = new LCOpenAIEmbeddings({
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.EMBED_MODEL || 'text-embedding-3-small',
  });

  // Simple query enhancement for better search results
  let searchQuery = q;

  // Enhance artwork questions with more specific terms
  if (
    /\b(what.*about|describe|tell.*about)\b/i.test(q) &&
    params.currentArtwork
  ) {
    searchQuery = `${q} ${params.currentArtwork.title} ${params.currentArtwork.artist} artwork description`;
  }

  if (RAG_DEBUG) {
    ragLogger.debug(
      { original: q, enhanced: searchQuery },
      'Query enhancement'
    );
  }

  // Get cached embedding for the query
  const queryEmbedding = await getCachedEmbedding(searchQuery, embeddings);

  // Use direct hybrid search with better external content balance
  const searchResults = await hybridSearch(
    searchQuery,
    queryEmbedding,
    recall,
    filters,
    {
      vectorWeight: 0.6, // Slightly lower vector weight to help lexical search
      lexicalWeight: 0.4, // Higher lexical weight to better match specific terms
      maxResults: recall,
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
    const externalCount = searchResults.filter(
      d => d.src?.type === 'external'
    ).length;
    ragLogger.debug({ hybridTop: peek }, 'hybrid search top results');
    ragLogger.debug(
      { externalCount },
      'external document count in search results'
    );
  }

  // Convert search results to documents
  let documents = searchResults.map(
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
        },
      })
  );

  // Skip exact-name boost for maximum speed

  // normalize -> your internal doc shape
  const fused = documents.map(doc => {
    const md: any = doc.metadata || {};
    return {
      id: md.id,
      type: md.type,
      sourceId: md.sourceId,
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

  // Enhanced post-filtering with external content boost
  const allowedTypes = params.filters?.type
    ? Array.isArray(params.filters.type)
      ? new Set(params.filters.type)
      : new Set([params.filters.type])
    : null;

  const allowedIds = params.filters?.sourceId
    ? Array.isArray(params.filters.sourceId)
      ? new Set(params.filters.sourceId.map((x: any) => Number(x)))
      : new Set([Number(params.filters.sourceId)])
    : null;

  // Boost external content scores to ensure they get included
  const boostedFused = fused.map(d => {
    if (d.type === 'external') {
      return { ...d, score: d.score * 1.2 }; // 20% boost for external content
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
          .map(d => `${d.type}:${d.sourceId}:${(d as any).section}`)
          .slice(0, 10)
          .join(' | '),
        totalScoped: scoped.length,
      },
      'scoped pool'
    );
  }

  // pinned + dedupe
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
  const seenKey = new Set(
    pinned.map(d => `${d.type}:${d.sourceId}:${d.section}`)
  );
  const pool = [
    ...pinned,
    ...basePool.filter(
      d => !seenKey.has(`${d.type}:${d.sourceId}:${(d as any).section}`)
    ),
  ];

  const ctxDocs = selectContext(pool, ctxBudget);

  if (ctxDocs.length === 0) {
    return {
      answer:
        lang === 'de'
          ? 'Ich finde dazu in diesem Korpus keine ausreichenden Informationen.'
          : "I don't have enough information in the corpus to answer that.",
      citations: [],
      used: {
        lang,
        k,
        ctxBudget,
        recall,
        model: process.env.LLM_MODEL || 'gpt-4o-mini',
      },
    };
  }

  const { formatted, citations } = formatContext(ctxDocs);
  const contextWithMeta = params.metaNote
    ? params.metaNote + formatted
    : formatted;

  // Simplified conversation context
  let conversationContext = `${q}\n\nLength: ${lengthHint}`;
  if (params.history && params.history.length > 0) {
    const historyText = params.history
      .map(t => `${t.role}: ${t.content}`)
      .join('\n');
    conversationContext = `Previous conversation:\n${historyText}\n\nCurrent question: ${q}\n\nLength: ${lengthHint}`;
  }
  const usr = userPrompt(conversationContext, contextWithMeta);

  // message-history aware call
  const runnable = createRunnableChain(
    llm,
    lang,
    params.currentArtwork,
    params.currentPerson
  );
  const sessionId = `khz:${lang}:${params.currentArtwork?.id ?? 'generic'}`;
  const response = await runnable.invoke(
    { user: usr },
    { configurable: { sessionId } }
  );

  const answer = String((response as any).content ?? '');

  const referencedCitations = filterReferencedCitations(answer, citations);

  return {
    answer,
    citations: referencedCitations,
    used: {
      lang,
      k,
      ctxBudget,
      recall,
      model: process.env.LLM_MODEL || 'gpt-4o-mini',
    },
  };
}

export async function rewriteQuery(
  q: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }> = [],
  meta: {
    artworkId?: number;
    title?: string;
    artist?: string;
    personId?: number;
    name?: string;
    dates?: string;
    lang?: string;
  } = {}
): Promise<string> {
  // Skip query transformation for maximum speed
  return q;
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
