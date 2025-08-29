import 'dotenv/config';
import { NextRequest } from 'next/server';
import { getCollection } from '../../../../../../../mongodb/config';
import { answerRag, rewriteQuery } from '../../../../../../lib/rag/answer-core';
import { ES_INDEX, esClient } from '../../../../../../lib/rag/es';
import type { Lang } from '../../../../../../lib/rag/types';
import { apiLogger } from '../../../../../../lib/logger';

export const runtime = 'nodejs';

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
    const k = Number.isFinite(body?.k) ? body.k : undefined;
    const maxContextTokens = Number.isFinite(body?.maxContextTokens)
      ? body.maxContextTokens
      : undefined;
    const history = body?.history || [];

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
