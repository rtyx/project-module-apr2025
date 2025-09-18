/**
 * Shared utilities for RAG query processing
 *
 * Provides common functionality for query classification, non-RAG query handling,
 * and document pinning across different RAG endpoints. Includes caching for
 * performance optimization and pattern-based query routing.
 *
 * @module RAGShared
 */

import { chatComplete } from '@/llm/client';
import { ES_INDEX, esClient } from '@/rag/stores/es';
import type { Lang } from '@/rag/types';
import { NextRequest } from 'next/server';

/**
 * Categories for query classification
 */
export type QueryCategory =
  | 'greeting'
  | 'gratitude'
  | 'general_knowledge'
  | 'artwork_specific'
  | 'person_specific';

// Cache for query classification to avoid repeated API calls
const classificationCache = new Map<string, QueryCategory>();

/**
 * Classify user queries to determine appropriate handling
 *
 * Uses pattern matching to categorize queries and route them to the appropriate handler.
 * Includes caching to avoid repeated classification of identical queries.
 *
 * Classification categories:
 * - greeting: Simple greetings requiring no RAG
 * - gratitude: Thank you messages
 * - general_knowledge: Generic art history questions
 * - artwork_specific/person_specific: Context-specific queries needing RAG
 *
 * @param query - User query string
 * @param lang - Language code
 * @param history - Conversation history (currently unused)
 * @param contextType - Whether in artwork or person context
 * @returns Promise<QueryCategory> - Classified category
 */
export async function classifyQuery(
  query: string,
  lang: string,
  history?: Array<{ role: string; content: string }>,
  contextType: 'artwork' | 'person' = 'artwork'
): Promise<QueryCategory> {
  const specificCategory =
    contextType === 'artwork' ? 'artwork_specific' : 'person_specific';

  // Check cache first
  const cacheKey = `${query.trim().toLowerCase()}_${contextType}`;
  if (classificationCache.has(cacheKey)) {
    return classificationCache.get(cacheKey)!;
  }

  // Enhanced fallback detection with more patterns
  const trimmedQuery = query.trim().toLowerCase();

  // Greeting patterns
  const greetingPatterns = [
    /^(hello|hi|hey|hallo|guten tag|guten morgen|guten abend)!?$/i,
    /^(good morning|good afternoon|good evening)!?$/i,
  ];

  if (greetingPatterns.some(pattern => pattern.test(trimmedQuery))) {
    classificationCache.set(cacheKey, 'greeting');
    return 'greeting';
  }

  // Gratitude patterns
  const gratitudePatterns = [
    /^(thanks|thank you|danke|danke schön|vielen dank)!?$/i,
    /^(appreciate|appreciated|schätze|geschätzt)/i,
  ];

  if (gratitudePatterns.some(pattern => pattern.test(trimmedQuery))) {
    classificationCache.set(cacheKey, 'gratitude');
    return 'gratitude';
  }

  // General knowledge patterns (art history, techniques, movements)
  const generalKnowledgePatterns = [
    /^(what is|was ist|what are|was sind).*(art|kunst|painting|malerei|sculpture|skulptur|movement|bewegung|technique|technik|impressionism|expressionism|renaissance|baroque|modern|contemporary)/i,
    /^(explain|erkläre|describe|beschreibe).*(impressionism|expressionism|renaissance|baroque|modern|contemporary|art|kunst)/i,
    /^(how to|wie man|how does|wie funktioniert).*(paint|malen|sculpt|bildhauen|create|erschaffen)/i,
    /^(history of|geschichte von|evolution of|entwicklung von).*(art|kunst)/i,
    // More flexible patterns for general art queries
    /(impressionism|expressionism|renaissance|baroque|modern art|contemporary art|art history|kunst geschichte)/i,
    /^(what is impressionism|explain baroque art|how to paint|history of art|was ist kunst|describe modern art)$/i,
  ];

  if (generalKnowledgePatterns.some(pattern => pattern.test(trimmedQuery))) {
    classificationCache.set(cacheKey, 'general_knowledge');
    return 'general_knowledge';
  }

  // For most other queries, assume they're specific to the current context
  // This reduces API calls and improves performance
  classificationCache.set(cacheKey, specificCategory);
  return specificCategory;
}

/**
 * Handle queries that don't require RAG processing
 *
 * Provides direct responses for greetings, gratitude, and general knowledge
 * questions without needing to search the document corpus. Uses LLM for
 * general knowledge questions and predefined responses for social interactions.
 *
 * @param query - User query string
 * @param category - Query category from classification
 * @param lang - Language code for response
 * @param contextType - Whether in artwork or person context
 * @returns Promise<any> - Formatted response object
 */
export async function handleNonRAGQuery(
  query: string,
  category: string,
  lang: string,
  contextType: 'artwork' | 'person' = 'artwork'
): Promise<any> {
  let systemPrompt = '';
  let maxTokens = 100;
  let responses: string[] = [];

  const contextLabel = contextType === 'artwork' ? 'Kunstwerk' : 'Künstler';
  const contextLabelEn = contextType === 'artwork' ? 'artwork' : 'artist';

  switch (category) {
    case 'greeting':
      responses =
        lang === 'de'
          ? [
              `Hallo! Wie kann ich Ihnen bei diesem ${contextLabel} helfen?`,
              `Guten Tag! Was möchten Sie über dieses ${contextLabel} wissen?`,
              `Hi! Ich beantworte gerne Ihre Fragen zu diesem ${contextLabel}.`,
            ]
          : [
              `Hello! How can I help you explore this ${contextLabelEn}?`,
              `Hi there! What would you like to know about this ${contextLabelEn}?`,
              `Hey! I'm here to answer your questions about this ${contextLabelEn}.`,
            ];

      return {
        answer: responses[Math.floor(Math.random() * responses.length)],
        citations: [],
        used: {
          lang,
          k: 0,
          ctxBudget: 0,
          recall: 0,
          model: 'greeting-handler',
        },
      };

    case 'gratitude':
      responses =
        lang === 'de'
          ? [
              'Gern geschehen! Ich helfe gerne weiter.',
              'Bitte schön! Ich helfe gerne weiter.',
              'Sehr gerne! Zögern Sie nicht, weitere Fragen zu stellen.',
            ]
          : [
              "You're welcome! Feel free to ask if you have any other questions.",
              "My pleasure! Let me know if there's anything else you'd like to know.",
              "Happy to help! Don't hesitate to ask more questions.",
            ];

      return {
        answer: responses[Math.floor(Math.random() * responses.length)],
        citations: [],
        used: {
          lang,
          k: 0,
          ctxBudget: 0,
          recall: 0,
          model: 'gratitude-handler',
        },
      };

    case 'general_knowledge':
      systemPrompt =
        lang === 'de'
          ? 'Du bist ein Kunstexperte. Beantworte allgemeine Kunstfragen basierend auf deinem Wissen.'
          : 'You are an art expert. Answer general art questions using your knowledge.';
      maxTokens = 300;
      break;
  }

  const answer = await chatComplete(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: query },
    ],
    {
      model: process.env.LLM_MODEL || 'gpt-4o-mini',
      max_output_tokens: maxTokens,
    }
  );

  return {
    answer,
    citations: [],
    used: { lang, k: 0, ctxBudget: 0, recall: 0, model: `${category}-handler` },
  };
}

export function pickLang(req: NextRequest, bodyLang?: Lang): Lang {
  return bodyLang === 'de' || bodyLang === 'en' ? bodyLang : 'en';
}

/**
 * Fetch pinned documents for a specific entity and section
 *
 * Retrieves high-priority documents from Elasticsearch for a given entity
 * (artwork or person) and section. Uses rank_feature scoring to prioritize
 * documents with higher priority values.
 *
 * @param id - Entity ID (artwork or person)
 * @param lang - Language code for filtering
 * @param type - Entity type ('artwork' | 'person')
 * @param section - Document section to retrieve
 * @param size - Maximum number of documents to return (default: 3)
 * @returns Promise<any[]> - Array of pinned document sources
 *
 * @requires Elasticsearch mapping with `section.keyword` and `priority` (rank_feature)
 */
export async function fetchPinnedMany(
  id: number,
  lang: string,
  type: 'artwork' | 'person',
  section: string,
  size = 3
) {
  const es = esClient();
  const { hits } = await es.search({
    index: ES_INDEX,
    size,
    _source: true,
    query: {
      bool: {
        must: [
          { term: { sourceId: id } },
          { term: { lang } },
          { term: { type } },
          { term: { 'section.keyword': section } },
        ],
        should: [{ rank_feature: { field: 'priority' } }],
        minimum_should_match: 0,
      },
    },
  });
  return (hits?.hits || []).map((h: any) => h._source);
}

/**
 * Pin person docs (bio/works) with a small priority nudge.
 */
export async function fetchPinnedPerson(
  pid: number,
  lang: string,
  section: 'bio' | 'works',
  size = 1
) {
  return fetchPinnedMany(pid, lang, 'person', section, size);
}

/**
 * Pin artwork docs related to this person with a small priority nudge.
 */
export async function fetchPinnedArtworks(
  personId: number,
  lang: string,
  size = 3
) {
  const es = esClient();
  const { hits } = await es.search({
    index: ES_INDEX,
    size,
    _source: true,
    query: {
      bool: {
        must: [{ term: { lang } }, { term: { type: 'artwork' } }],
        should: [
          { term: { personIds: personId } },
          { rank_feature: { field: 'priority' } },
        ],
        minimum_should_match: 1,
      },
    },
  });
  return (hits?.hits || []).map((h: any) => h._source);
}
