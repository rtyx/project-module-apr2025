import "dotenv/config";
import { OpenAIEmbeddings } from "./embed";
import { knnSearch, lexicalSearch, rrfMerge } from "./es";
import { chatComplete } from "./llm";
import { formatContext, sanitizeQuestion, systemPrompt, userPrompt } from "./prompt";
import { selectContext } from "./select";
import type { Lang } from "./types";

export type AnswerParams = {
  q: string;
  lang?: Lang;                         // "en" | "de"
  k?: number;                          // results to fuse
  maxContextTokens?: number;           // budget for context packing
  filters?: Record<string, any>;       // ES filters: { lang, type, sourceId, onView, category }
};

export type AnswerResult = {
  answer: string;
  citations: Array<{
    n: number;
    id: string;
    type: "artwork" | "person";
    sourceId: number;
    lang: Lang;
    title?: string;
    score?: number;
  }>;
  used: {
    lang: Lang;
    k: number;
    ctxBudget: number;
    recall: number;
    model: string;
  };
};

export async function answerRag(params: AnswerParams): Promise<AnswerResult> {
  const q = sanitizeQuestion(params.q || "");
  if (!q) throw new Error("Empty query");

  const lang = params.lang === "de" ? "de" : "en";
  const k = Number.isFinite(params.k) ? Math.max(1, Math.min(20, params.k as number)) : 8;
  const recall = Math.max(50, k * 5);
  const ctxBudget = Number.isFinite(params.maxContextTokens) ? Math.max(500, Math.min(6000, params.maxContextTokens as number)) : 3000;

  const filters: Record<string, any> = { ...(params.filters || {}) };
  if (!filters.lang) filters.lang = lang;

  // 1) Embed query
  const emb = new OpenAIEmbeddings(
    process.env.OPENAI_API_KEY!,
    process.env.EMBED_MODEL,
    Number(process.env.EMBED_DIMS || 1536)
  );
  const [qvec] = await emb.embed([q]);

  // 2) Retrieval (vector + lexical)
  const [knn, bm25] = await Promise.all([
    knnSearch(qvec, recall, filters),
    lexicalSearch(q, recall, filters),
  ]);

  // 3) Fuse & select context within budget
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

  const ctxDocs = selectContext(fused, ctxBudget);
  if (ctxDocs.length === 0) {
    return {
      answer: lang === "de"
        ? "Ich finde dazu in diesem Korpus keine ausreichenden Informationen."
        : "I don't have enough information in the corpus to answer that.",
      citations: [],
      used: { lang, k, ctxBudget, recall, model: process.env.LLM_MODEL || "gpt-4o-mini" }
    };
  }

  const { formatted, citations } = formatContext(ctxDocs);
  const sys = systemPrompt(lang);
  const usr = userPrompt(q, formatted);

  // 4) Call LLM
  const answer = await chatComplete(
    [
      { role: "system", content: sys },
      { role: "user", content: usr }
    ],
    { model: process.env.LLM_MODEL, max_output_tokens: Number(process.env.LLM_MAX_OUTPUT_TOKENS || 512) }
  );

  return {
    answer,
    citations,
    used: { lang, k, ctxBudget, recall, model: process.env.LLM_MODEL || "gpt-4o-mini" }
  };
}
