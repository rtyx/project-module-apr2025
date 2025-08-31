import 'dotenv/config';
import { NextRequest } from 'next/server';
import { getCollection } from '../../../../../../../mongodb/config';
import { apiLogger } from '../../../../../../lib/logger';
import { answerRag, rewriteQuery } from '../../../../../../lib/rag/answer-core';
import { ES_INDEX, esClient } from '../../../../../../lib/rag/es';
import { chatComplete } from '../../../../../../lib/rag/llm';
import type { Lang } from '../../../../../../lib/rag/types';

export const runtime = 'nodejs';

async function classifyQuery(
  query: string,
  lang: string,
  history?: Array<{ role: string; content: string }>
): Promise<
  'greeting' | 'gratitude' | 'general_knowledge' | 'artwork_specific'
> {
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
            content:
              'Classify the user query into one of these categories. The user is viewing a specific artwork page, so be conservative - when in doubt, choose artwork_specific to show information about this particular artwork.',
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
            description:
              'Classify the user query based on what type of response it needs',
            parameters: {
              type: 'object',
              properties: {
                category: {
                  type: 'string',
                  enum: [
                    'greeting',
                    'gratitude',
                    'general_knowledge',
                    'artwork_specific',
                  ],
                  description:
                    'greeting: hello, hi, thanks, casual conversation; general_knowledge: general art history, techniques, movements the LLM knows; artwork_specific: questions about this specific artwork needing database info; creative: write a poem about art, creative writing; math: calculations, numbers',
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
  return greetings.test(query.trim()) ? 'greeting' : 'artwork_specific';
}

async function handleNonRAGQuery(
  query: string,
  category: string,
  lang: string
): Promise<any> {
  let systemPrompt = '';
  let maxTokens = 100;
  let responses: string[] = [];

  switch (category) {
    case 'greeting':
      // Check if it's a gratitude expression vs initial greeting

      responses =
        lang === 'de'
          ? [
              'Hallo! Wie kann ich Ihnen bei diesem Kunstwerk helfen?',
              'Guten Tag! Was möchten Sie über dieses Werk wissen?',
              'Hi! Ich beantworte gerne Ihre Fragen zu diesem Kunstwerk.',
            ]
          : [
              'Hello! How can I help you explore this artwork?',
              'Hi there! What would you like to know about this piece?',
              "Hey! I'm here to answer your questions about this artwork.",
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

function pickLang(req: NextRequest, bodyLang?: Lang): Lang {
  if (bodyLang === 'de' || bodyLang === 'en') return bodyLang;
  const accept = req.headers.get('accept-language') || '';
  return /^de\b/i.test(accept) ? 'de' : 'en';
}

/**
 * Pin N documents for a given artwork + section, preferring higher priority.
 * Requires ES mapping to have `section.keyword` and `priority` (rank_feature).
 */
async function fetchPinnedMany(
  id: number,
  lang: string,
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
          { term: { type: 'artwork' } },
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
async function fetchPinnedPerson(
  pid: number,
  lang: string,
  section: 'bio' | 'works',
  size = 1
) {
  const es = esClient();
  const { hits } = await es.search({
    index: ES_INDEX,
    size,
    _source: true,
    query: {
      bool: {
        must: [
          { term: { sourceId: pid } },
          { term: { lang } },
          { term: { type: 'person' } },
          { term: { 'section.keyword': section } },
        ],
        should: [{ rank_feature: { field: 'priority' } }],
        minimum_should_match: 0,
      },
    },
  });
  return (hits?.hits || []).map((h: any) => h._source);
}

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params;
    const body = await req.json().catch(() => ({}) as any);
    const q = String(body?.q ?? '').trim();
    if (!q)
      return new Response(JSON.stringify({ error: 'Empty query' }), {
        status: 400,
      });

    const lang = pickLang(req, body?.lang);
    const history = body?.history || [];

    // Classify query to determine if RAG is needed
    const queryCategory = await classifyQuery(q, lang, history);

    // Handle non-RAG queries directly
    if (queryCategory !== 'artwork_specific') {
      const result = await handleNonRAGQuery(q, queryCategory, lang);
      return Response.json(result);
    }

    const k = Number.isFinite(body?.k) ? body.k : undefined;
    const maxContextTokens = Number.isFinite(body?.maxContextTokens)
      ? body.maxContextTokens
      : undefined;

    // Look up the artwork to find linked person IDs
    const numId = Number(id);
    const artworksCollection = await getCollection('artworks');
    const art = (await artworksCollection.findOne({ Id: numId })) as any;
    const personIds = (art?.ObjPersonRef?.Items || [])
      .map((it: any) => it?.ReferencedId)
      .filter((x: any) => Number.isFinite(Number(x)))
      .map((x: any) => Number(x));

    // Extract artwork metadata for query rewrite
    const artworkTitle = art?.ObjTitleTxt;
    const primaryArtist =
      art?.ObjPersonRef?.Items?.[0]?.LinkLabelTxt ||
      art?.ObjPersonRef?.Items?.[0]?.LinkLabelTxt_en ||
      art?.ObjPersonRef?.Items?.[0]?.LinkLabelTxt_de;

    // Rewrite query to be self-contained with context
    const standalone = await rewriteQuery(q, history, {
      artworkId: numId,
      title: artworkTitle,
      artist: primaryArtist,
      lang,
    });

    if (process.env.RAG_DEBUG === '1') {
      apiLogger.info({ original: q, standalone }, 'RAG query rewrite');
    }

    // Build filters to include both the artwork and those persons
    const filters = {
      lang,
      type: ['artwork', 'person'],
      sourceId: [numId, ...personIds],
    };

    // === PINS: high-signal sections only ===
    const overview = await fetchPinnedMany(numId, lang, 'overview', 1);
    const desc = await fetchPinnedMany(numId, lang, 'description', 1);
    const facts = await fetchPinnedMany(numId, lang, 'facts', 1);
    const prov = await fetchPinnedMany(numId, lang, 'provenance', 3);
    const provActors = await fetchPinnedMany(
      numId,
      lang,
      'provenance-actors',
      1
    );

    // choose main person id if available
    const primaryPersonId = personIds.length > 0 ? personIds[0] : undefined;
    const bio = primaryPersonId
      ? await fetchPinnedPerson(primaryPersonId, lang, 'bio', 1)
      : [];
    const works = primaryPersonId
      ? await fetchPinnedPerson(primaryPersonId, lang, 'works', 1)
      : [];

    // NO 'full' or 'raw-lite' (those are low-signal and disabled in builders)
    const pinned = [
      ...overview,
      ...desc,
      ...facts,
      ...prov,
      ...provActors,
      ...bio,
      ...works,
    ];

    // Build metadata note
    const onView = art?.ObjOnViewBoo;
    const metaBits: string[] = [];
    if (typeof onView === 'boolean')
      metaBits.push(
        onView
          ? lang === 'de'
            ? 'Ausgestellt: Ja'
            : 'On view: Yes'
          : lang === 'de'
            ? 'Ausgestellt: Nein'
            : 'On view: No'
      );
    if (art?.ObjDimensionsTxt_de || art?.ObjDimensionsTxt_en)
      metaBits.push(
        (lang === 'de' ? 'Masse: ' : 'Dimensions: ') +
          (lang === 'de' ? art?.ObjDimensionsTxt_de : art?.ObjDimensionsTxt_en)
      );
    const hasImage = !!art?.ObjMultimediaMainImageRef?.Items?.length;
    if (hasImage)
      metaBits.push(
        lang === 'de'
          ? 'Bild online verfügbar: Ja'
          : 'Image available online: Yes'
      );
    const metaNote = metaBits.length
      ? (lang === 'de' ? 'Meta:\n' : 'Meta:\n') + metaBits.join('\n') + '\n\n'
      : '';

    const result = await answerRag({
      q: standalone,
      lang,
      k,
      maxContextTokens,
      filters,
      pinned,
      history,
      metaNote,
    });
    return Response.json(result);
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || 'Internal error' }),
      { status: 500 }
    );
  }
}
