import "dotenv/config";
import { NextRequest } from "next/server";
import { answerRag } from "../../../../../lib/rag/answer-core";
import type { Lang } from "../../../../../lib/rag/types";

export const runtime = "nodejs";

function pickLang(req: NextRequest, bodyLang?: Lang): Lang {
  if (bodyLang === "de" || bodyLang === "en") return bodyLang;
  const accept = req.headers.get("accept-language") || "";
  return /^de\b/i.test(accept) ? "de" : "en";
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const body = await req.json().catch(() => ({} as any));
    const q = String(body?.q ?? "").trim();
    if (!q) return new Response(JSON.stringify({ error: "Empty query" }), { status: 400 });

    const lang = pickLang(req, body?.lang);
    const k = Number.isFinite(body?.k) ? body.k : 8;
    const maxContextTokens = Number.isFinite(body?.maxContextTokens) ? body.maxContextTokens : 2500;

    const filters = {
      lang,
      type: "artwork",
      sourceId: Number(id)
    };

    const result = await answerRag({ q, lang, k, maxContextTokens, filters });
    return Response.json(result);
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || "Internal error" }), { status: 500 });
  }
}
