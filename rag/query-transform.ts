/**
 * @fileoverview RAG query transformation module
 *
 * Transforms user queries into optimized search queries for the RAG system.
 * Uses LangChain and OpenAI to intelligently expand queries, resolve pronouns,
 * and add relevant search terms for better retrieval results.
 *
 * @module rag/query-transform
 */

import { AIMessage, BaseMessage, HumanMessage } from '@langchain/core/messages';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
import { ChatOpenAI } from '@langchain/openai';

/**
 * OpenAI model instance configured for query transformation.
 * Uses low temperature for consistent, focused transformations.
 */
const model = new ChatOpenAI({
  modelName: process.env.LLM_MODEL || 'gpt-4o-mini',
  temperature: 0.1,
  maxTokens: 100,
});

/**
 * LangChain prompt template for query transformation.
 * Includes conversation context and specific rules for art/museum queries.
 */
const queryTransformPrompt = ChatPromptTemplate.fromMessages([
  new MessagesPlaceholder('messages'),
  [
    'user',
    `Given the above conversation, generate a search query to look up in order to get information relevant to the conversation.

Rules for query transformation:
1. If the query mentions "he", "she", or "they", replace with the person's name from context
2. For artwork questions in specific locations, include "sculpture" as a search term
3. Expand generic terms like "artwork" to include "painting", "sculpture", "artwork"
4. Preserve all proper nouns and location names
5. Include relevant artistic terms based on the question

Examples:
- "Does he have any artwork in Chicago?" → "Pablo Picasso artwork sculpture Chicago"
- "What paintings did she create?" → "Frida Kahlo paintings artwork"
- "Where are his sculptures located?" → "Pablo Picasso sculptures location"

Only respond with the transformed query, nothing else.`,
  ],
]);

/**
 * LangChain transformation chain that processes queries through the prompt and model.
 */
export const queryTransformChain = queryTransformPrompt.pipe(model).pipe(new StringOutputParser());

/**
 * Transforms a user query into an optimized search query for RAG retrieval.
 *
 * Uses LangChain and OpenAI to:
 * - Resolve pronouns using conversation context
 * - Expand generic terms ("artwork" → "painting sculpture artwork")
 * - Add location-specific terms for artwork searches
 * - Preserve proper nouns and artistic terminology
 *
 * @param originalQuery - The raw user query to transform
 * @param context - Entity context (person or artwork information)
 * @param context.personId - ID of person being discussed
 * @param context.name - Name of person being discussed
 * @param context.dates - Birth/death dates of person
 * @param context.artworkId - ID of artwork being discussed
 * @param context.title - Title of artwork being discussed
 * @param context.artist - Artist of artwork being discussed
 * @param history - Recent conversation history for context
 * @returns Promise resolving to the transformed query string
 *
 * @example
 * ```typescript
 * const context = { name: "Pablo Picasso", dates: "1881-1973" };
 * const history = [
 *   { role: "user", content: "Tell me about Pablo Picasso" },
 *   { role: "assistant", content: "Pablo Picasso was a Spanish painter..." }
 * ];
 *
 * const transformed = await transformQuery(
 *   "Does he have any artwork in Chicago?",
 *   context,
 *   history
 * );
 * // Returns: "Pablo Picasso artwork sculpture Chicago"
 * ```
 */
export async function transformQuery(
  originalQuery: string,
  context: {
    personId?: number;
    name?: string;
    dates?: string;
    artworkId?: number;
    title?: string;
    artist?: string;
  },
  history: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Promise<string> {
  // Build context message
  let contextString = '';
  if (context.personId) {
    contextString = `Person: ${context.name || ''} (${context.dates || ''})`;
  } else if (context.artworkId) {
    contextString = `Artwork: ${context.title || ''} by ${context.artist || ''}`;
  }

  // Convert history to LangChain messages
  const messages: BaseMessage[] = [];

  // Add context if available
  if (contextString) {
    messages.push(new HumanMessage(`Context: ${contextString}`));
  }

  // Add conversation history
  history.slice(-3).forEach(turn => {
    if (turn.role === 'user') {
      messages.push(new HumanMessage(turn.content));
    } else if (turn.role === 'assistant') {
      messages.push(new AIMessage(turn.content));
    }
  });

  // Add the current query
  messages.push(new HumanMessage(originalQuery));

  try {
    const transformedQuery = await queryTransformChain.invoke({
      messages,
    });

    return transformedQuery.trim();
  } catch (error) {
    console.error('Query transformation failed:', error);

    // Fallback: simple expansion
    let fallback = originalQuery;

    // Replace pronouns with person name if available
    if (context.name && /\b(he|she|they)\b/i.test(originalQuery)) {
      fallback = originalQuery.replace(/\b(he|she|they)\b/gi, context.name);
    }

    // Add sculpture for location-based artwork questions
    if (
      /\b(artwork|art|piece|work)\b/i.test(originalQuery) &&
      /\b(in|at|from|located|where)\s+/i.test(originalQuery)
    ) {
      fallback += ' sculpture';
    }

    return fallback;
  }
}
