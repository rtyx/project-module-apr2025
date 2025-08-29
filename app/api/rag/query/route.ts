import 'dotenv/config';
import { NextRequest } from 'next/server';
import { OpenAIEmbeddings } from '../../../../lib/rag/embed';
import { knnSearch, lexicalSearch, rrfMerge } from '../../../../lib/rag/es';
import type { QueryRequest } from '../../../../lib/rag/types';

export const runtime = 'nodejs';

function coerceInt(value: unknown, def: number, min = 1, max = 50): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return def;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as QueryRequest | any;
    const q = String(body?.q ?? '').trim();
    if (!q) {
      return new Response(JSON.stringify({ error: 'Empty query' }), {
        status: 400,
      });
    }

    const k = coerceInt(body?.k, 8, 1, 20);
    const filters = (body?.filters ?? {}) as Record<string, any>;

    // determine lang
    const accept = req.headers.get('accept-language') || '';
    const headerLang = /^de\b/i.test(accept) ? 'de' : 'en';
    const lang =
      body?.lang === 'de' || body?.lang === 'en' ? body.lang : headerLang;

    // inject default language if caller didn't specify one
    if (!filters.lang) filters.lang = lang;

    const debug = req.nextUrl.searchParams.get('debug') === '1';

    // 1) Embed the query once
    const emb = new OpenAIEmbeddings(
      process.env.OPENAI_API_KEY!,
      process.env.EMBED_MODEL,
      Number(process.env.EMBED_DIMS || 1536)
    );
    const [qvec] = await emb.embed([q]);

    // 2) Run vector + lexical in parallel, with generous recall (RRF will trim)
    const recall = Math.max(50, k * 5);
    const [knn, bm25] = await Promise.all([
      knnSearch(qvec, recall, filters),
      lexicalSearch(q, recall, filters),
    ]);

    // 3) Fuse with RRF
    const fused = rrfMerge(knn, bm25, k).map((x: any) => {
      const src = x.src ?? {};
      return {
        id: src.id ?? x.id,
        type: src.type,
        sourceId: src.sourceId,
        lang: src.lang,
        title: src.title,
        snippet:
          typeof src.chunk === 'string' ? src.chunk.slice(0, 400) : undefined,
        score: Number(x.score),
        highlights: x.hi?.chunk ?? undefined,
        metadata: {
          onView: src.onView,
          personSort: src.personSort,
          categories: src.categories,
          systematics: src.systematics,
        },
      };
    });

    const payload = debug
      ? { results: fused, debug: { k, recall, filters } }
      : { results: fused };

    return Response.json(payload);
  } catch (err: any) {
    const msg = err && err.message ? err.message : 'Internal error';
    return new Response(JSON.stringify({ error: msg }), { status: 500 });
  }
}
