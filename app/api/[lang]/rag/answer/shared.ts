import { chatComplete } from '@/src/llm/client';
import { ES_INDEX, esClient } from '@/src/rag/stores/es';
import type { Lang } from '@/src/rag/types';
import { NextRequest } from 'next/server';

export type QueryCategory = 'greeting' | 'gratitude' | 'general_knowledge' | 'artwork_specific' | 'person_specific';

export async function classifyQuery(
  query: string,
  lang: string,
  history?: Array<{ role: string; content: string }>,
  contextType: 'artwork' | 'person' = 'artwork'
): Promise<QueryCategory> {
  const specificCategory = contextType === 'artwork' ? 'artwork_specific' : 'person_specific';
  
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `Classify the user query into one of these categories. The user is viewing a specific ${contextType} page, so be conservative - when in doubt, choose ${specificCategory} to show information about this particular ${contextType}.`,
          },
          // Add conversation history for context
          ...(history || []).slice(-2).map(turn => ({
            role: turn.role as 'user' | 'assistant',
            content: turn.content.substring(0, 200), // Truncate to save tokens
          })),
          {
            role: 'user',
            content: query,
          },
        ],
        functions: [
          {
            name: 'classify_query',
            description: 'Classify the user query based on what type of response it needs',
            parameters: {
              type: 'object',
              properties: {
                category: {
                  type: 'string',
                  enum: [
                    'greeting',
                    'gratitude',
                    'general_knowledge',
                    specificCategory,
                  ],
                  description: `greeting: hello, hi, thanks, casual conversation; general_knowledge: general art history, techniques, movements the LLM knows that are NOT specific to the current ${contextType}; ${specificCategory}: questions about this specific ${contextType} needing database info, including questions about people mentioned in connection with this ${contextType} (collectors, dealers, previous owners, etc.); creative: write a poem about art, creative writing; math: calculations, numbers`,
                },
                confidence: {
                  type: 'number',
                  description: 'Confidence score 0-1',
                },
              },
              required: ['category', 'confidence'],
            },
          },
        ],
        function_call: { name: 'classify_query' },
        temperature: 0.1,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      const functionCall = data.choices[0]?.message?.function_call;
      if (functionCall) {
        const args = JSON.parse(functionCall.arguments);
        return args.category;
      }
    }
  } catch (error) {
    console.warn('Query classification failed:', error);
  }

  // Fallback to simple detection
  const greetings =
    /^(hello|hi|hey|thanks|thank you|good morning|good afternoon|good evening)!?$/i;
  return greetings.test(query.trim()) ? 'greeting' : specificCategory;
}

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
  if (bodyLang === 'de' || bodyLang === 'en') return bodyLang;
  const accept = req.headers.get('accept-language') || '';
  return /^de\b/i.test(accept) ? 'de' : 'en';
}

/**
 * Pin N documents for a given entity + section, preferring higher priority.
 * Requires ES mapping to have `section.keyword` and `priority` (rank_feature).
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
        must: [
          { term: { lang } },
          { term: { type: 'artwork' } },
        ],
        should: [
          { term: { personIds: personId } },
          { rank_feature: { field: 'priority' } }
        ],
        minimum_should_match: 1,
      },
    },
  });
  return (hits?.hits || []).map((h: any) => h._source);
}
