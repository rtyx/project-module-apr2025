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
    type: 'artwork' | 'person';
    sourceId: number;
    lang: Lang;
    title?: string;
    score?: number;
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

  // Extract exact name/quote for lexical boost
  function extractQuotedOrName(q: string): string | null {
    const s = q.trim();
    const quoted = s.match(/"([^"]{2,})"/)?.[1];
    if (quoted) return quoted;

    // Look for "who is X" or "what is X" patterns
    const whoWhatPattern = s.match(
      /\b(who|what|who's|what's)\s+(?:is\s+)?([A-ZÄÖÜ][a-zA-ZÄÖÜäöü''-]+(?:\s+[A-ZÄÖÜ][a-zA-ZÄÖÜäöü''-]+){0,3})\b/i
    );
    if (whoWhatPattern) return whoWhatPattern[2];

    // Look for names at the end of the question
    const endPattern = s.match(
      /\b([A-ZÄÖÜ][a-zA-ZÄÖÜäöü''-]+(?:\s+[A-ZÄÖÜ][a-zA-ZÄÖÜäöü''-]+){0,3})\s*\?*$/
    );
    if (endPattern) return endPattern[1];

    return null;
  }

  // 1) Embed query
  const emb = new OpenAIEmbeddings(
    process.env.OPENAI_API_KEY!,
    process.env.EMBED_MODEL,
    Number(process.env.EMBED_DIMS || 1536)
  );
  const [qvec] = await emb.embed([q]);

  // 2) Retrieval (vector + lexical)
  const exact = extractQuotedOrName(q);
  let bm25 = await lexicalSearch(q, recall, filters);

  // If we found an exact name, do a second lexical search for exact matches
  if (exact) {
    const exactResults = await lexicalSearch(exact, 3, filters);
    if (exactResults?.hits?.length > 0) {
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
  }

  const knn = await knnSearch(qvec, recall, filters);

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
      },
    };
  });

  // HARD POST-FILTER after fusion to enforce scope
  // Special handling for artwork-specific queries to prevent cross-contamination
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

  const scoped = fused.filter(d => {
    const okType = allowedTypes ? allowedTypes.has(d.type) : true;
    const okId = allowedIds ? allowedIds.has(Number(d.sourceId)) : true;

    // For artwork-specific queries, ensure we don't mix up artwork and person IDs
    // If we have both artwork and person in allowed types, be more restrictive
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

    return okType && okId;
  });

  if (RAG_DEBUG) {
    ragLogger.debug(
      {
        scopedPool: scoped
          .map(d => `${d.type}:${d.sourceId}:${(d as any).section}`)
          .slice(0, 10)
          .join(' | '),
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
  const sys = systemPrompt(lang);

  // Build conversation context with history
  let conversationContext = `${q}\n\nLength: ${lengthHint}`;
  if (params.history && params.history.length > 0) {
    const historyText = params.history
      .map(turn => `${turn.role}: ${turn.content}`)
      .join('\n');
    conversationContext = `Previous conversation:\n${historyText}\n\nCurrent question: ${q}\n\nLength: ${lengthHint}`;
  }

  const usr = userPrompt(conversationContext, contextWithMeta);

  // 4) Call LLM
  const answer = await chatComplete(
    [
      { role: 'system', content: sys },
      { role: 'user', content: usr },
    ],
    {
      model: process.env.LLM_MODEL,
      max_output_tokens: Number(process.env.LLM_MAX_OUTPUT_TOKENS || 512),
    }
  );

  return {
    answer,
    citations,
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
