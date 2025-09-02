import { apiLogger } from '@/app/lib/logger';
import { getCollection } from '@/mongodb/config';
import { answerRag, rewriteQuery } from '@/src/rag';
import type { Lang } from '@/src/rag/types';
import { NextRequest } from 'next/server';
import {
    classifyQuery,
    fetchPinnedArtworks,
    fetchPinnedMany,
    fetchPinnedPerson,
    handleNonRAGQuery,
    pickLang
} from './shared';

export interface RAGContext {
  id: number;
  lang: Lang;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  k?: number;
  maxContextTokens?: number;
}

export interface ArtworkContext extends RAGContext {
  type: 'artwork';
  artwork: any;
  personIds: number[];
}

export interface PersonContext extends RAGContext {
  type: 'person';
  person: any;
}

export type Context = ArtworkContext | PersonContext;

export async function handleRAGRequest(
  req: NextRequest,
  context: Context
): Promise<Response> {
  try {
    const body = await req.json().catch(() => ({}) as any);
    const q = String(body?.q ?? '').trim();
    if (!q) {
      return new Response(JSON.stringify({ error: 'Empty query' }), {
        status: 400,
      });
    }

    const lang = pickLang(req, body?.lang);
    const history = (body?.history || []) as Array<{ role: 'user' | 'assistant'; content: string }>;

    // Classify query to determine if RAG is needed
    const queryCategory = await classifyQuery(q, lang, history, context.type);

    // Handle non-RAG queries directly
    const specificCategory = context.type === 'artwork' ? 'artwork_specific' : 'person_specific';
    if (queryCategory !== specificCategory) {
      const result = await handleNonRAGQuery(q, queryCategory, lang, context.type);
      return Response.json(result);
    }

    const k = Number.isFinite(body?.k) ? body.k : undefined;
    const maxContextTokens = Number.isFinite(body?.maxContextTokens)
      ? body.maxContextTokens
      : undefined;

    if (context.type === 'artwork') {
      return handleArtworkRAG(context as ArtworkContext, q, lang, history, k, maxContextTokens);
    } else {
      return handlePersonRAG(context as PersonContext, q, lang, history, k, maxContextTokens);
    }
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || 'Internal error' }),
      { status: 500 }
    );
  }
}

async function handleArtworkRAG(
  context: ArtworkContext,
  q: string,
  lang: Lang,
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  k?: number,
  maxContextTokens?: number
): Promise<Response> {
  const { artwork, personIds } = context;

  // Extract artwork metadata for query rewrite
  const artworkTitle = artwork?.ObjTitleTxt;
  const primaryArtist =
    artwork?.ObjPersonRef?.Items?.[0]?.LinkLabelTxt ||
    artwork?.ObjPersonRef?.Items?.[0]?.LinkLabelTxt_en ||
    artwork?.ObjPersonRef?.Items?.[0]?.LinkLabelTxt_de;

  // Rewrite query to be self-contained with context
  const standalone = await rewriteQuery(q, history, {
    artworkId: context.id,
    title: artworkTitle,
    artist: primaryArtist,
    lang,
  });

  if (process.env.RAG_DEBUG === '1') {
    apiLogger.info({ original: q, standalone }, 'RAG query rewrite');
  }

  // Use broad search filters - let ranking find relevant content
  const filters = {
    lang,
    type: ['artwork', 'person', 'external'],
    // Don't restrict sourceId - let search find what's actually relevant
  };

  // Build metadata note
  const onView = artwork?.ObjOnViewBoo;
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
  if (artwork?.ObjDimensionsTxt_de || artwork?.ObjDimensionsTxt_en)
    metaBits.push(
      (lang === 'de' ? 'Masse: ' : 'Dimensions: ') +
        (lang === 'de' ? artwork?.ObjDimensionsTxt_de : artwork?.ObjDimensionsTxt_en)
    );
  const hasImage = !!artwork?.ObjMultimediaMainImageRef?.Items?.length;
  if (hasImage)
    metaBits.push(
      lang === 'de'
        ? 'Bild online verfügbar: Ja'
        : 'Image available online: Yes'
    );
  const metaNote = metaBits.length
    ? (lang === 'de' ? 'Meta:\n' : 'Meta:\n') + metaBits.join('\n') + '\n\n'
    : '';

  // Build context info about current artwork to include in prompt
  const artworkContext = {
    id: context.id,
    title: artworkTitle,
    artist: primaryArtist,
    metadata: metaNote
  };

  const result = await answerRag({
    q: standalone,
    lang,
    k,
    maxContextTokens,
    filters,
    pinned: [], // Remove pinned docs - let natural search ranking work
    history,
    metaNote: '', // Clear metaNote since it's now in artworkContext
    currentArtwork: artworkContext, // Pass artwork context to be included in prompt
  });
  return Response.json(result);
}

async function handlePersonRAG(
  context: PersonContext,
  q: string,
  lang: Lang,
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  k?: number,
  maxContextTokens?: number
): Promise<Response> {
  const { person } = context;

  // Extract person metadata for query rewrite
  const personName = person.PersonNameTxt;
  const personDates = person.PersonDateTxt;

  // Rewrite query to be self-contained with context
  const standalone = await rewriteQuery(q, history, {
    personId: context.id,
    name: personName,
    dates: personDates,
    lang,
  });

  if (process.env.RAG_DEBUG === '1') {
    apiLogger.info({ original: q, standalone }, 'RAG query rewrite');
  }

  // Use broad search filters - let ranking find relevant content
  const filters = {
    lang,
    type: ['person', 'artwork', 'external'],
    // Don't restrict sourceId - let search find what's actually relevant
  };

  // No pinned documents - let natural search ranking work

  // Build context info about current person to include in prompt
  const personContext = {
    id: context.id,
    name: personName,
    dates: personDates,
    metadata: person.PersonGndLink ? 'GND Link: Available\n' : ''
  };

  const result = await answerRag({
    q: standalone,
    lang,
    k,
    maxContextTokens,
    filters,
    pinned: [], // Remove pinned docs - let natural search ranking work
    history,
    metaNote: '', // Clear metaNote since it's now in personContext
    currentPerson: personContext, // Pass person context to be included in prompt
  });
  return Response.json(result);
}

export async function createArtworkContext(id: string): Promise<ArtworkContext> {
  const numId = Number(id);
  const artworksCollection = await getCollection('artworks');
  const art = (await artworksCollection.findOne({ Id: numId })) as any;
  
  if (!art) {
    throw new Error('Artwork not found');
  }

  const personIds = (art?.ObjPersonRef?.Items || [])
    .map((it: any) => it?.ReferencedId)
    .filter((x: any) => Number.isFinite(Number(x)))
    .map((x: any) => Number(x));

  return {
    type: 'artwork',
    id: numId,
    lang: 'en', // Will be overridden by pickLang
    history: [],
    artwork: art,
    personIds,
  };
}

export async function createPersonContext(id: string): Promise<PersonContext> {
  const numId = Number(id);
  const personsCollection = await getCollection('persons');
  const person = (await personsCollection.findOne({ Id: numId })) as any;
  
  if (!person) {
    throw new Error('Person not found');
  }

  return {
    type: 'person',
    id: numId,
    lang: 'en', // Will be overridden by pickLang
    history: [],
    person,
  };
}

