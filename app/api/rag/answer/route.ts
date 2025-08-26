import "dotenv/config";
import { NextRequest } from "next/server";
import { OpenAIEmbeddings } from "../../../lib/rag/embed";
import { knnSearch, lexicalSearch, rrfMerge } from "../../../lib/rag/es";
import { formatContext, sanitizeQuestion, systemPrompt, userPrompt } from "../../../lib/rag/prompt";
import { selectContext } from "../../../lib/rag/select";

export const runtime = "nodejs";

function coerceInt(value: unknown, def: number, min = 1, max = 8192): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return def;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({} as any));
    const qRaw = String(body?.q ?? "");
    const q = sanitizeQuestion(qRaw);
    if (!q) return new Response(JSON.stringify({ error: "Empty query" }), { status: 400 });

    // lang heuristic
    const accept = req.headers.get("accept-language") || "";
    const headerLang = /^de\b/i.test(accept) ? "de" : "en";
    const lang = body?.lang === "de" || body?.lang === "en" ? body.lang : headerLang;

    const k = coerceInt(body?.k, 8, 1, 20);
    const recall = Math.max(50, k * 5);
    const ctxBudget = coerceInt(body?.maxContextTokens, 3000, 500, 6000);

    const filters: Record<string, any> = { ...(body?.filters || {}) };
    if (!filters.lang) filters.lang = lang;
    
    // Inject artwork scoping if provided
    if (body?.scope?.artworkId) {
      filters.type = "artwork";
      filters.sourceId = Number(body.scope.artworkId);
    }

    // Embed the question
    const emb = new OpenAIEmbeddings(
      process.env.OPENAI_API_KEY!,
      process.env.EMBED_MODEL,
      Number(process.env.EMBED_DIMS || 1536)
    );
    const [qvec] = await emb.embed([q]);

    // Retrieval in parallel
    const [knn, bm25] = await Promise.all([
      knnSearch(qvec, recall, filters),
      lexicalSearch(q, recall, filters),
    ]);

    // Fuse and take top-k for synthesis input
    const fused = rrfMerge(knn, bm25, Math.max(k, 12)).map((x: any) => {
      const src = x.src ?? {};
      return {
        id: src.id ?? x.id,
        type: src.type,
        sourceId: src.sourceId,
        lang: src.lang,
        title: src.title,
        chunk: typeof src.chunk === "string" ? src.chunk : "",
        score: Number(x.score),
        metadata: {
          onView: src.onView,
          personSort: src.personSort,
          categories: src.categories,
          systematics: src.systematics,
        }
      };
    });

    // Budgeted context selection
    const ctxDocs = selectContext(fused, ctxBudget);
    if (ctxDocs.length === 0) {
      return Response.json({
        answer: lang === "de"
          ? "Ich finde dazu in diesem Korpus keine ausreichenden Informationen."
          : "I don't have enough information in the corpus to answer that.",
        citations: [],
        used: { lang, k, ctxBudget, recall }
      });
    }

    const { formatted, citations } = formatContext(ctxDocs);
    const sys = systemPrompt(lang);
    const usr = userPrompt(q, formatted);

    // Call LLM
    const { chatComplete } = await import("../../../lib/rag/llm");
    const answer = await chatComplete(
      [
        { role: "system", content: sys },
        { role: "user", content: usr }
      ],
      { model: process.env.LLM_MODEL, max_output_tokens: Number(process.env.LLM_MAX_OUTPUT_TOKENS || 512) }
    );

    return Response.json({
      answer,
      citations,
      used: { lang, k, ctxBudget, recall, model: process.env.LLM_MODEL || "gpt-4o-mini" }
    });
  } catch (err: any) {
    const msg = err?.message || "Internal error";
    return new Response(JSON.stringify({ error: msg }), { status: 500 });
  }
}

