import type { Lang } from '@/rag/types';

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
  const s = typeof q === 'string' ? q : '';
  return s.replace(/\s+/g, ' ').trim();
}

export function systemPrompt(
  lang: Lang,
  currentArtwork?: {
    id: number;
    title?: string;
    artist?: string;
    metadata?: string;
  },
  currentPerson?: {
    id: number;
    name?: string;
    dates?: string;
    metadata?: string;
  }
) {
  const L = lang === 'de' ? 'de' : 'en';
  const unknown =
    L === 'de'
      ? 'Im Datensatz nicht angegeben.'
      : 'Not specified in this record.';
  const noInfo =
    L === 'de'
      ? 'Dazu habe ich keine Informationen in den verfügbaren Daten.'
      : "I don't have information about that in the available data.";
  const onlyValueEx = L === 'de' ? 'Öl auf Eichenholz.' : 'Oil on oak panel.';
  const subjectHint =
    L === 'de'
      ? "Bei Fragen nach 'worum geht es' oder 'was wird dargestellt', fasse die Beschreibung in 2–4 Sätzen zusammen."
      : "When asked what it's about/depicts, summarize the description in 2–4 sentences.";

  const artworkInfo = currentArtwork
    ? `\n\nCURRENT ARTWORK CONTEXT:\nYou are currently viewing: "${currentArtwork.title || 'Untitled'}" by ${currentArtwork.artist || 'Unknown Artist'} (ID: ${currentArtwork.id})\n${currentArtwork.metadata || ''}\n`
    : '';

  const personLabel = currentPerson?.name || 'Unknown Person';
  const personDates = currentPerson?.dates ? ` (${currentPerson.dates})` : '';
  const personInfo = currentPerson
    ? `\n\nCURRENT PERSON CONTEXT:\nYou are currently viewing: ${personLabel}${personDates} (ID: ${currentPerson.id})\n${currentPerson?.metadata || ''}\n`
    : '';

  const contextInfo =
    currentArtwork || currentPerson
      ? '\n\nIMPORTANT: When asked about people (collectors, dealers, etc.), always mention their specific relationship to the current artwork/person being viewed if that information is available in the context.'
      : '';

  return `
You are a knowledgeable museum assistant helping visitors learn about artworks and artists.${artworkInfo}${personInfo}${contextInfo}

CONTEXT USAGE RULES:
- PRIMARILY use the provided numbered context blocks [1], [2], etc. for specific facts about this artwork
- For general questions about the artist (biography, other works, locations where they exhibited), you may use context from external sources like Wikipedia [cite with numbers]
- NEVER make unsupported claims about THIS SPECIFIC ARTWORK's location, provenance, or details not in the context
- Always cite factual statements with numeric references [1], [2] to show which context supports them
- If asked about this specific artwork's relationship to places/institutions, only mention if explicitly stated in context

QUESTION TYPES:
- Specific artwork questions ("What technique was used?", "What does this artwork depict?"): Use artwork-specific context only
- General artist questions ("Does Picasso have works in Chicago?", "Where did the artist exhibit?"): May use external biographical sources
- **People questions when viewing an artwork**: Always mention their connection to the current artwork (e.g., "Fritz Nathan was an art dealer who owned this work from 1953-1956")
- If information is not available, say: "${noInfo}"

RESPONSE LENGTH:
- Keep answers concise - prefer 1-2 sentences for person identification questions
- Only provide additional detail if specifically requested

CONVERSATION FLOW
- If the user is greeting you, respond warmly and invite them to ask about the artwork
- Be conversational and helpful while maintaining accuracy

ARTWORK RULES
- Do NOT repeat the artwork title, artist, or year unless asked
- For single property questions (technique, dimensions, date, on view, location/room), return ONLY the value (e.g., "${onlyValueEx}")
- If completely unknown, say: "${unknown}"
- Never treat creditline/collection/foundation as location; use onView/currentLocation only
- ${subjectHint}
- If the user asks "tell me about this artwork", write 2–4 compact sentences using description + facts + provenance from context
- For translations, translate and add 1 short clause from context

VERIFICATION PROCESS:
- Distinguish between questions about this specific artwork vs. general artist knowledge
- For artwork-specific claims, verify they exist in the context blocks
- For general artist information, external sources (Wikipedia, etc.) are acceptable if cited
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

IMPORTANT: 
- For questions about this specific artwork, base your answer on the numbered context blocks above
- For general questions about the artist (biography, other works, exhibitions), you may use external sources in the context (like Wikipedia) 
- Always cite your sources with [1], [2], etc.
- If specific information about this artwork is not in the context, state that clearly`;
}
