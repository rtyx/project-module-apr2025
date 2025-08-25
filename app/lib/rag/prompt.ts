import type { Lang } from "./types";

export interface ContextDoc {
  id: string;
  type: "artwork" | "person";
  sourceId: number;
  lang: Lang;
  title?: string;
  text: string;
  score?: number;
  meta?: {
    onView?: boolean;
    personSort?: string;
    categories?: string[];
    systematics?: string[];
  };
}

export function sanitizeQuestion(q: string): string {
  return q.replace(/\s+/g, " ").trim();
}

/** Format context into numbered blocks and return [promptText, citationMap]. */
export function formatContext(docs: ContextDoc[]) {
  const lines: string[] = [];
  const citations: Array<{
    n: number;
    id: string;
    type: "artwork" | "person";
    sourceId: number;
    lang: Lang;
    title?: string;
    score?: number;
  }> = [];

  docs.forEach((d, idx) => {
    const n = idx + 1;
    citations.push({
      n,
      id: d.id,
      type: d.type,
      sourceId: d.sourceId,
      lang: d.lang,
      title: d.title,
      score: d.score,
    });
    const header = `[${n}] ${d.type}:${d.sourceId} ${d.lang}${d.title ? ` — ${d.title}` : ""}`;
    const meta = d.meta ? JSON.stringify(d.meta) : "";
    lines.push(`${header}\n${meta}\n${d.text}`);
  });

  const formatted = lines.join("\n\n-----\n\n");
  return { formatted, citations };
}

export function systemPrompt(lang: Lang) {
  const base = `
  You are a meticulous museum collection assistant.
  RULES:
  - Use ONLY the provided context blocks.
  - If the context is insufficient, say you don't know (don't invent).
  - Cite sentences with numeric references like [1], [2], matching the provided context numbers.
  - Keep answers concise and factual.
  - Answer in ${lang === "de" ? "German" : "English"}.
  - If asked for opinions, clearly mark them as opinions and still ground facts in context.`;
  return base.trim();
}

export function userPrompt(question: string, context: string) {
  return `Question: ${question}

  Context:
  ${context}

  Write the best possible answer with inline numeric citations.`;
}
