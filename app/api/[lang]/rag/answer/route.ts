import { answerRag } from '@/rag';
import type { Lang } from '@/rag/types';
import 'dotenv/config';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

function pickLang(req: NextRequest, bodyLang?: Lang): Lang {
  return bodyLang === 'de' || bodyLang === 'en' ? bodyLang : 'en';
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}) as any);
    const q = String(body?.q ?? '').trim();
    if (!q)
      return new NextResponse(JSON.stringify({ error: 'Empty query' }), {
        status: 400,
      });

    const lang = pickLang(req, body?.lang);
    const k = Number.isFinite(body?.k) ? body.k : undefined;
    const maxContextTokens = Number.isFinite(body?.maxContextTokens)
      ? body.maxContextTokens
      : undefined;

    const filters = { ...(body?.filters || {}) };
    filters.lang = lang; // Always override with detected language
    // Optional scope injection kept for compatibility
    if (body?.scope?.artworkId) {
      filters.type = 'artwork';
      filters.sourceId = Number(body.scope.artworkId);
    }

    const result = await answerRag({ q, lang, k, maxContextTokens, filters });
    return NextResponse.json(result);
  } catch (err: any) {
    return new NextResponse(
      JSON.stringify({ error: err?.message || 'Internal error' }),
      { status: 400 }
    );
  }
}
