export async function chatComplete(
  messages: Array<{ role: 'system' | 'user'; content: string }>,
  opts?: {
    model?: string;
    max_output_tokens?: number;
    temperature?: number;
  }
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY missing');
  const model = opts?.model || process.env.LLM_MODEL || 'gpt-4o-mini';
  const maxTokens =
    opts?.max_output_tokens ?? Number(process.env.LLM_MAX_OUTPUT_TOKENS || 512);
  const temperature = opts?.temperature ?? 0.2;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!res.ok) {
    const t = await res.text();
    throw new Error(`LLM error: ${res.status} ${t}`);
  }
  const json = await res.json();
  const content = json?.choices?.[0]?.message?.content;
  return typeof content === 'string' ? content : '';
}
