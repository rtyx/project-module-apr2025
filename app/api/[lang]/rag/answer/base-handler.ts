/**
 * Core RAG (Retrieval-Augmented Generation) request handler
 *
 * This module provides the base functionality for handling RAG queries in the context
 * of specific artworks or persons. It includes query classification, context building,
 * and response generation using hybrid search and LLM synthesis.
 *
 * Key features:
 * - Query classification to determine if RAG is needed
 * - Context-aware query rewriting with artwork/person metadata
 * - Hybrid search across artwork, person, and external documents
 * - Pinned document system for high-priority context
 * - Multilingual support (German/English)
 *
 * @module RAGBaseHandler
 */

import { apiLogger } from '@/app/lib/logger';
import { getCollection } from '@/ingest/mongodb/config';
import { answerRag, rewriteQuery } from '@/rag';
import type { Lang } from '@/rag/types';
import { NextRequest } from 'next/server';
import { classifyQuery, handleNonRAGQuery } from './shared';

/**
 * Base interface for RAG request contexts
 */
export interface RAGContext {
  id: number;
  lang: Lang;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  k?: number;
  maxContextTokens?: number;
}

/**
 * Context for artwork-specific RAG queries
 */
export interface ArtworkContext extends RAGContext {
  type: 'artwork';
  /** Transformed artwork data from MongoDB */
  artwork: any;
  /** IDs of persons associated with this artwork */
  personIds: number[];
}

/**
 * Context for person-specific RAG queries
 */
export interface PersonContext extends RAGContext {
  type: 'person';
  /** Transformed person data from MongoDB */
  person: any;
}

/**
 * Union type for all supported RAG contexts
 */
export type Context = ArtworkContext | PersonContext;

/**
 * Main entry point for handling RAG requests
 *
 * Processes incoming requests, classifies queries, and routes to appropriate
 * handlers based on context type (artwork vs person). Includes query validation,
 * language detection, and error handling.
 *
 * @param req - The Next.js request object containing query and parameters
 * @param context - Either ArtworkContext or PersonContext with relevant data
 * @returns Promise<Response> - JSON response with answer, citations, and metadata
 *
 * @throws Returns 400 for empty queries
 * @throws Returns 500 for internal processing errors
 */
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

    const lang = body?.lang === 'de' || body?.lang === 'en' ? body.lang : 'en';
    const history = (body?.history || []) as Array<{
      role: 'user' | 'assistant';
      content: string;
    }>;

    // Classify query to determine if RAG is needed
    const queryCategory = await classifyQuery(q, lang, history, context.type);

    // Handle non-RAG queries directly
    const specificCategory =
      context.type === 'artwork' ? 'artwork_specific' : 'person_specific';
    if (queryCategory !== specificCategory) {
      const result = await handleNonRAGQuery(
        q,
        queryCategory,
        lang,
        context.type
      );
      return Response.json(result);
    }

    const k = Number.isFinite(body?.k) ? body.k : undefined;
    const maxContextTokens = Number.isFinite(body?.maxContextTokens)
      ? body.maxContextTokens
      : undefined;

    if (context.type === 'artwork') {
      return await handleArtworkRAG(
        context as ArtworkContext,
        q,
        lang,
        history,
        k,
        maxContextTokens
      );
    } else {
      return await handlePersonRAG(
        context as PersonContext,
        q,
        lang,
        history,
        k,
        maxContextTokens
      );
    }
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || 'Internal error' }),
      { status: 500 }
    );
  }
}

/**
 * Handle RAG queries specific to artworks
 *
 * Processes queries in the context of a specific artwork, building rich metadata
 * context and performing hybrid search with artwork-specific filtering and boosting.
 * Includes special handling for current location information and artwork metadata.
 *
 * @param context - Artwork context with transformed data and person associations
 * @param q - User query string
 * @param lang - Language code ('en' | 'de')
 * @param history - Previous conversation messages for context
 * @param k - Number of search results to retrieve (optional)
 * @param maxContextTokens - Maximum tokens for context budget (optional)
 * @returns Promise<Response> - JSON response with RAG answer and citations
 */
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
  const artworkTitle = artwork?.title;
  const primaryArtist = artwork?.personListLabel;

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
  const onView = artwork?.onView;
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
  if (artwork?.dimensions)
    metaBits.push(
      (lang === 'de' ? 'Masse: ' : 'Dimensions: ') + artwork.dimensions
    );
  const hasImage = !!artwork?.multimediaMainImageRef?.items?.length;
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
    metadata: metaNote,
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

/**
 * Handle RAG queries specific to persons/artists
 *
 * Processes queries in the context of a specific person, building person-centric
 * metadata and performing hybrid search across person, artwork, and external documents.
 * Uses natural search ranking without pinned documents for optimal relevance.
 *
 * @param context - Person context with transformed data
 * @param q - User query string
 * @param lang - Language code ('en' | 'de')
 * @param history - Previous conversation messages for context
 * @param k - Number of search results to retrieve (optional)
 * @param maxContextTokens - Maximum tokens for context budget (optional)
 * @returns Promise<Response> - JSON response with RAG answer and citations
 */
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
  const personName = person.name;
  const personDates = person.dates;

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
    metadata: person.gndLink ? 'GND Link: Available\n' : '',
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

export async function createArtworkContext(
  id: string,
  lang: string = 'en'
): Promise<ArtworkContext> {
  const numId = Number(id);
  const artworksCollection = await getCollection('artworks');
  const rawData = (await artworksCollection.findOne({ Id: numId })) as any;

  if (!rawData) {
    throw new Error('Artwork not found');
  }

  // Transform the raw data using the same transformation system as the artwork API
  const { transformArtwork } = await import('@/app/lib/mappers/artwork-mapper');

  // Convert MongoDB ObjectId to expected format for transformation
  const objData = {
    ...rawData,
    _id: rawData._id ? { $oid: rawData._id.toString() } : undefined,
  } as any;

  // Transform the data to get the processed artwork with personWorksCount
  const artwork = transformArtwork(objData, lang as 'de' | 'en');

  const personIds = (rawData?.ObjPersonRef?.Items || [])
    .map((it: any) => it?.ReferencedId)
    .filter((x: any) => Number.isFinite(Number(x)))
    .map((x: any) => Number(x));

  return {
    type: 'artwork',
    id: numId,
    lang: lang as 'de' | 'en',
    history: [],
    artwork,
    personIds,
  };
}

/**
 * Create a person context for RAG processing
 *
 * Fetches person data from MongoDB, transforms it using the person mapper,
 * and prepares it for RAG query processing. Includes biographical information
 * and related metadata.
 *
 * @param id - Person ID as string
 * @param lang - Language preference ('en' | 'de'), defaults to 'en'
 * @returns Promise<PersonContext> - Complete person context for RAG
 * @throws Error if person is not found in database
 */
export async function createPersonContext(
  id: string,
  lang: string = 'en'
): Promise<PersonContext> {
  const numId = Number(id);
  const personsCollection = await getCollection('persons');
  const rawData = (await personsCollection.findOne({ Id: numId })) as any;

  if (!rawData) {
    throw new Error('Person not found');
  }

  // Transform the raw data using the same transformation system as the person API
  const { transformPerson } = await import('@/app/lib/mappers/person-mapper');

  // Transform the data to get the processed person data
  const person = transformPerson(rawData, lang as 'de' | 'en');

  return {
    type: 'person',
    id: numId,
    lang: lang as 'de' | 'en',
    history: [],
    person,
  };
}
