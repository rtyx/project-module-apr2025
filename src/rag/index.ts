import { ragLogger } from '@/app/lib/logger';
import { knnSearch, lexicalSearch, rrfMerge } from '@/src/rag/stores/es';
import 'dotenv/config';
import { chatComplete } from '../llm/client';
import {
  formatContext,
  sanitizeQuestion,
  systemPrompt,
  userPrompt,
} from '../prompts';
import { OpenAIEmbeddings } from './embeddings';
import { RelevanceScorer } from './scoring/relevance-scorer';
import { selectContext } from './synthesize/select';
import type { Lang } from './types';

const RAG_DEBUG = process.env.RAG_DEBUG === '1';

export type AnswerParams = {
  q: string;
  lang?: Lang; // "en" | "de"
  k?: number; // results to fuse
  maxContextTokens?: number; // budget for context packing
  filters?: Record<string, any>; // ES filters: { lang, type, sourceId, onView, category }
  pinned?: any[]; // pinned documents to always include in context
  history?: Array<{ role: 'user' | 'assistant'; content: string }>; // recent chat turns for context
  metaNote?: string; // metadata note to prepend to context
  currentArtwork?: {
    id: number;
    title?: string;
    artist?: string;
    metadata?: string;
  }; // current artwork context to include in prompt
  currentPerson?: {
    id: number;
    name?: string;
    dates?: string;
    metadata?: string;
  }; // current person context to include in prompt
};

function answerMode(q: string): 'value' | 'brief' | 'rich' {
  const s = q.toLowerCase().trim();
  if (
    /\b(technique|medium|material|dimensions?|size|date|year|on\s*(display|view)|where\b.*(exhibit|display))\b/.test(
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

  // Compute answer mode and length hint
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
  const recall = 120;
  const ctxBudget = Number.isFinite(params.maxContextTokens)
    ? Math.max(1200, Math.min(7000, params.maxContextTokens as number))
    : 4500;

  const filters: Record<string, any> = { ...(params.filters || {}) };
  if (!filters.lang) filters.lang = lang;

  // Extract exact name/quote for lexical boost (person/artist names only)
  function extractQuotedOrName(q: string): string | null {
    const s = q.trim();
    const quoted = s.match(/"([^"]{2,})"/)?.[1];
    if (quoted) return quoted;

    // Look for "who is X" or "what is X" patterns (person questions)
    const whoWhatPattern = s.match(
      /\b(who|what|who's|what's)\s+(?:is\s+)?([A-ZÄÖÜ][a-zA-ZÄÖÜäöü''-]+(?:\s+[A-ZÄÖÜ][a-zA-ZÄÖÜäöü''-]+){0,3})\b/i
    );
    if (whoWhatPattern) return whoWhatPattern[2];

    // Don't extract names from location/place questions (generic pattern)
    if (/\b(in|at|from|located|where)\s+/i.test(s)) {
      return null;
    }

    // For questions with location-like patterns, don't do name boosting
    if (/\b(museum|gallery|collection|institute)\b/i.test(s)) {
      return null;
    }

    return null; // Disable name extraction entirely to avoid edge cases
  }

  // 1) Embed query and extract exact terms in parallel
  const emb = new OpenAIEmbeddings(
    process.env.OPENAI_API_KEY!,
    process.env.EMBED_MODEL,
    Number(process.env.EMBED_DIMS || 1536)
  );
  
  const exact = extractQuotedOrName(q);
  
  // Start embedding and lexical search in parallel
  const [qvec, bm25] = await Promise.all([
    emb.embed([q]).then(vectors => vectors[0]),
    lexicalSearch(q, recall, filters)
  ]);

  // 2) Enhanced retrieval with parallel processing
  const searchPromises = [knnSearch(qvec, recall, filters)];
  
  // Add exact search if we found an exact name
  if (exact) {
    searchPromises.push(lexicalSearch(exact, 3, filters));
  }
  
  const [knn, exactResults] = await Promise.all(searchPromises);

  // Process exact matches if found
  if (exact && exactResults?.hits?.length > 0) {
    // Merge exact matches into bm25 results with boosted scores
    const exactHits = exactResults.hits.slice(0, 3).map((hit: any) => ({
      ...hit,
      _score: hit._score * 1.5, // Boost exact matches
    }));

    // Combine and deduplicate by ID
    const seen = new Set(bm25.hits?.map((h: any) => h._id) || []);
    const uniqueExact = exactHits.filter((hit: any) => !seen.has(hit._id));

    if (uniqueExact.length > 0) {
      // Prepend exact matches to bm25 results
      if (bm25.hits) {
        bm25.hits = [...uniqueExact, ...bm25.hits];
      }

      if (RAG_DEBUG) {
        ragLogger.debug(
          { exact, addedResults: uniqueExact.length },
          `Exact name boost for "${exact}": added ${uniqueExact.length} results`
        );
      }
    }
  }

  if (RAG_DEBUG) {
    const peek = (hits: any, n = 5) =>
      hits?.hits
        ?.slice(0, n)
        .map(
          (x: any) =>
            `${x?._source?.type}:${x?._source?.sourceId}:${x?._source?.section} score=${x?._score?.toFixed?.(3)}`
        )
        .join(' | ') || 'no hits';
    ragLogger.debug({ knnTop: peek(knn) }, 'knn top');
    ragLogger.debug({ bm25Top: peek(bm25) }, 'bm25 top');
    
    // Debug: Count external documents in results
    const knnExternalCount = knn?.hits?.filter((h: any) => h._source?.type === 'external').length || 0;
    const bm25ExternalCount = bm25?.hits?.filter((h: any) => h._source?.type === 'external').length || 0;
    ragLogger.debug({ knnExternalCount, bm25ExternalCount }, 'external document counts in search results');
  }

  // 3) Fuse & select context within budget
  const fused = rrfMerge(knn, bm25, Math.max(k, 12)).map((x: any) => {
    const src = x.src ?? {};
    return {
      id: src.id ?? x.id,
      type: src.type,
      sourceId: src.sourceId,
      lang: src.lang,
      title: src.title,
      chunk: typeof src.chunk === 'string' ? src.chunk : '',
      score: Number(x.score),
      metadata: {
        onView: src.onView,
        personSort: src.personSort,
        categories: src.categories,
        systematics: src.systematics,
        // External document fields
        sourceType: src.sourceType,
        sourceUrl: src.sourceUrl,
        extractedAt: src.extractedAt,
      },
    };
  });

  // ENHANCED POST-FILTER with relevance scoring to prevent hallucinations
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

  // Initialize scorer for artwork queries
  const scorer = new RelevanceScorer();
  
  // Determine if this is an artwork-specific query for enhanced filtering
  const isArtworkQuery = allowedTypes?.has('artwork') && allowedIds && Array.isArray(params.filters?.sourceId);
  const primaryArtworkId = isArtworkQuery ? params.filters!.sourceId[0] : null;
  const artworkTitle = isArtworkQuery ? 'Unknown Artwork' : null; // This should be passed in, but we'll work with what we have

  const scoped = fused.filter(d => {
    const okType = allowedTypes ? allowedTypes.has(d.type) : true;
    const okId = allowedIds ? allowedIds.has(Number(d.sourceId)) : true;

    // Basic type and ID filtering
    if (!okType || !okId) {
      return false;
    }
    
    // Light filtering for external documents - they often contain valid general knowledge
    if (d.type === 'external' && isArtworkQuery && primaryArtworkId) {
      // Only filter out clearly irrelevant external documents
      const relevanceScore = scorer.scoreArtworkContext(
        artworkTitle || `Artwork ${primaryArtworkId}`,
        String(primaryArtworkId),
        { content: d.chunk, metadata: d.metadata },
        0.2 // Very low threshold for external docs to preserve general knowledge
      );
      
      if (!relevanceScore.shouldInclude) {
        if (RAG_DEBUG) {
          ragLogger.debug(
            {
              docId: d.id,
              score: relevanceScore.score,
              reasons: relevanceScore.reasons
            },
            'Filtered external document due to very low relevance'
          );
        }
        return false;
      }
    }

    // For artwork-specific queries, ensure we don't mix up artwork and person IDs
    if (
      allowedTypes &&
      allowedIds &&
      allowedTypes.has('artwork') &&
      allowedTypes.has('person') &&
      params.filters?.sourceId
    ) {
      // Assuming the first ID in the sourceId array is the primary artwork ID
      const sourceIdArray = Array.isArray(params.filters.sourceId)
        ? params.filters.sourceId
        : [params.filters.sourceId];
      const primaryArtworkId = sourceIdArray[0];
      const personIds = sourceIdArray.slice(1);

      if (d.type === 'artwork') {
        // Only allow the specific artwork
        return Number(d.sourceId) === Number(primaryArtworkId);
      } else if (d.type === 'person') {
        // Only allow the specific persons
        return personIds.includes(Number(d.sourceId));
      }
    }

    return true;
  });

  if (RAG_DEBUG) {
    const externalInScoped = scoped.filter(d => d.type === 'external').length;
    ragLogger.debug(
      {
        scopedPool: scoped
          .map(d => `${d.type}:${d.sourceId}:${(d as any).section}`)
          .slice(0, 10)
          .join(' | '),
        externalInScoped,
        totalScoped: scoped.length
      },
      'scoped pool'
    );
  }

  // Inject pinned documents at the front (dedupe by id)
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
    metadata: src, // keep meta
  }));
  const seen = new Set(pinned.map(d => `${d.type}:${d.sourceId}:${d.section}`));
  const pool = [
    ...pinned,
    ...basePool.filter(
      d => !seen.has(`${d.type}:${d.sourceId}:${(d as any).section}`)
    ),
  ];

  if (RAG_DEBUG && pinned.length > 0) {
    ragLogger.debug(
      {
        pinnedDocs: pinned
          .map(d => `${d.type}:${d.sourceId}:${d.section}`)
          .join(' | '),
      },
      'pinned docs'
    );
  }
  const ctxDocs = selectContext(pool, ctxBudget);
  
  // Light validation for artwork queries - ensure we have some relevant context
  if (isArtworkQuery && primaryArtworkId && ctxDocs.length > 0) {
    const hasArtworkContext = ctxDocs.some(doc => 
      doc.type === 'artwork' && Number(doc.sourceId) === Number(primaryArtworkId)
    );
    const hasExternalContext = ctxDocs.some(doc => doc.type === 'external');
    
    // Only fail if we have no artwork-specific OR external context
    if (!hasArtworkContext && !hasExternalContext) {
      if (RAG_DEBUG) {
        ragLogger.debug(
          {
            contextCount: ctxDocs.length,
            hasArtworkContext,
            hasExternalContext
          },
          'No relevant context found for artwork query'
        );
      }
      return {
        answer:
          lang === 'de'
            ? 'Ich finde dazu keine ausreichenden Informationen.'
            : "I don't have enough information to answer that question.",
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
  }
  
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
  const sys = systemPrompt(lang, params.currentArtwork, params.currentPerson);

  // Build conversation context with history
  let conversationContext = `${q}\n\nLength: ${lengthHint}`;
  if (params.history && params.history.length > 0) {
    const historyText = params.history
      .map(turn => `${turn.role}: ${turn.content}`)
      .join('\n');
    conversationContext = `Previous conversation:\n${historyText}\n\nCurrent question: ${q}\n\nLength: ${lengthHint}`;
  }

  const usr = userPrompt(conversationContext, contextWithMeta);

  // 4) Call LLM with reduced temperature for factual accuracy
  const answer = await chatComplete(
    [
      { role: 'system', content: sys },
      { role: 'user', content: usr },
    ],
    {
      model: process.env.LLM_MODEL,
      max_output_tokens: Number(process.env.LLM_MAX_OUTPUT_TOKENS || 512),
      temperature: 0.1, // Lower temperature to reduce hallucinations
    }
  );

  // Filter citations to only include those actually referenced in the answer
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
  const L = meta.lang === 'de' ? 'de' : 'en';
  const sys =
    L === 'de'
      ? 'Formuliere die letzte Nutzerfrage als eigenständige Suchanfrage. Behalte Namen/Eigennamen. Nutze den Kontext der Unterhaltung. Kein Kommentar, nur die Anfrage.'
      : 'Rewrite the latest user question as a standalone search query. Keep proper nouns. Use conversation context. No commentary, only the query.';

  // Convert history to user messages for chatComplete compatibility
  const historyMsgs = history.slice(-6).map(turn => ({
    role: 'user' as const,
    content: `${turn.role}: ${turn.content}`,
  }));

  // Build context string based on whether we're dealing with artwork or person
  let contextString = '';
  if (meta.artworkId) {
    contextString = `Artwork: ${meta.title || ''}\nArtist: ${meta.artist || ''}`;
  } else if (meta.personId) {
    contextString = `Person: ${meta.name || ''}\nDates: ${meta.dates || ''}`;
  }

  const msgs = [
    { role: 'system' as const, content: sys },
    ...historyMsgs,
    {
      role: 'user' as const,
      content: `Latest question: ${q}\n${contextString}`,
    },
  ];
  const out = await chatComplete(msgs, {
    model: process.env.LLM_MODEL || 'gpt-4o-mini',
    max_output_tokens: 64,
  });
  return (out || q).trim();
}

/**
 * Filter citations to only include those actually referenced in the answer
 */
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
  // Find all citation numbers referenced in the answer [1], [2], etc.
  const referencedNumbers = new Set<number>();
  const citationMatches = answer.match(/\[(\d+)\]/g);
  
  if (citationMatches) {
    for (const match of citationMatches) {
      const num = parseInt(match.slice(1, -1), 10);
      if (!isNaN(num)) {
        referencedNumbers.add(num);
      }
    }
  }
  
  // If no citations were referenced, return empty array
  if (referencedNumbers.size === 0) {
    return [];
  }
  
  // Return only citations that were actually referenced
  return allCitations.filter(citation => referencedNumbers.has(citation.n));
}

