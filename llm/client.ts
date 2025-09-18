/**
 * OpenAI LLM client wrapper for chat completions
 *
 * Provides a simplified interface to the OpenAI Chat Completions API
 * with environment-based configuration defaults.
 *
 * @param messages - Array of messages with role ('system' | 'user') and content
 * @param opts - Optional configuration overrides
 * @param opts.model - LLM model to use (defaults to env.LLM_MODEL or 'gpt-4o-mini')
 * @param opts.max_output_tokens - Maximum tokens in response (defaults to env.LLM_MAX_OUTPUT_TOKENS or 512)
 * @param opts.temperature - Sampling temperature 0-1 (defaults to 0.2)
 *
 * @returns Promise resolving to the generated text content
 *
 * @throws Error if OPENAI_API_KEY environment variable is missing
 * @throws Error if the OpenAI API request fails
 *
 * @example
 * ```typescript
 * const response = await chatComplete([
 *   { role: 'system', content: 'You are a helpful assistant.' },
 *   { role: 'user', content: 'What is the capital of France?' }
 * ]);
 * console.log(response); // "Paris is the capital of France."
 * ```
 */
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
