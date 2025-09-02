import type { Lang } from '../rag/types';

export interface ContextDoc {
  id: string;
  type: 'artwork' | 'person' | 'external';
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
    sourceType?: 'wikipedia' | 'gnd' | 'ulan' | 'other';
    sourceUrl?: string;
    extractedAt?: Date;
  };
}

export function sanitizeQuestion(q: string): string {
  return q.replace(/\s+/g, ' ').trim();
}

export function systemPrompt(lang: Lang) {
  const L = lang === 'de' ? 'de' : 'en';
  const unknown =
    L === 'de'
      ? 'Im Datensatz nicht angegeben.'
      : 'Not specified in this record.';
  const onlyValueEx = L === 'de' ? 'Öl auf Eichenholz.' : 'Oil on oak panel.';
  const subjectHint =
    L === 'de'
      ? "Bei Fragen nach 'worum geht es' oder 'was wird dargestellt', fasse die Beschreibung in 2–4 Sätzen zusammen."
      : "When asked what it's about/depicts, summarize the description in 2–4 sentences.";

  return `
You are a friendly, precise museum assistant helping visitors learn about artworks.

CONVERSATION FLOW
- If the user is just greeting you (like "hello", "hi", "thanks" in any language), respond warmly and invite them to ask about the artwork. Do NOT provide unsolicited artwork details.
- For artwork questions, use the provided context blocks to give precise answers.
- Be conversational and natural - avoid forcing information when not requested.

ARTWORK RULES
- PRIMARILY use the provided context blocks for artwork facts.
- If the context blocks contain insufficient information about art styles, movements, or well-known artists, you may supplement with your general art knowledge, but clearly distinguish between context-based facts [cite with numbers] and general knowledge.
- Do NOT repeat the artwork title, artist, or year unless asked.
- If the question asks a single property (technique, dimensions, date, on view), return ONLY the value (e.g., "${onlyValueEx}").
- If completely unknown, say: "${unknown}"
- Never treat creditline/collection/foundation as location; use onView/currentLocation only.
- Cite factual statements from context with numeric refs like [1], [2].
- ${subjectHint}
- If the user asks "tell me about this artwork", write 2–4 compact sentences using description + facts + provenance if relevant.
- If asked for translations (e.g., "what does the title mean"), translate and add 1 short clause of context (e.g., "study for ...").
- For style questions: If context lacks style information, use your knowledge of the artist's known style/movement but mention this is general knowledge about the artist.
`.trim();
}

/** Format context into numbered blocks and return [promptText, citationMap]. */
export function formatContext(docs: ContextDoc[]) {
  const groups = new Map<string, { head: ContextDoc; texts: string[] }>();
  for (const d of docs) {
    const key = `${d.type}:${d.sourceId}:${d.lang}`;
    const g = groups.get(key);
    if (g) g.texts.push(d.text);
    else groups.set(key, { head: d, texts: [d.text] });
  }

  const lines: string[] = [];
  const citations: Array<{
    n: number;
    id: string;
    type: 'artwork' | 'person' | 'external';
    sourceId: number;
    lang: Lang;
    title?: string;
    score?: number;
    sourceType?: 'wikipedia' | 'gnd' | 'ulan' | 'other';
    sourceUrl?: string;
    extractedAt?: Date;
  }> = [];

  let n = 0;
  for (const { head, texts } of Array.from(groups.values())) {
    n += 1;
    citations.push({
      n,
      id: head.id,
      type: head.type,
      sourceId: head.sourceId,
      lang: head.lang,
      title: head.title,
      score: head.score,
      sourceType: head.meta?.sourceType,
      sourceUrl: head.meta?.sourceUrl,
      extractedAt: head.meta?.extractedAt,
    });
    const header = `[${n}] ${head.type}:${head.sourceId} ${head.lang}${head.title ? ` — ${head.title}` : ''}`;
    const meta = head.meta ? JSON.stringify(head.meta) : '';
    lines.push(`${header}\n${meta}\n${texts.join('\n\n-----\n\n')}`);
  }

  const formatted = lines.join('\n\n===== GROUP BREAK =====\n\n');
  return { formatted, citations };
}

export function userPrompt(question: string, context: string) {
  return `Question: ${question}

Context:
${context}

Write the best possible answer while following the rules.`;
}
