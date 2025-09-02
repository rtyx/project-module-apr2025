import { AIMessage, BaseMessage, HumanMessage } from "@langchain/core/messages";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { ChatOpenAI } from "@langchain/openai";

// Create the LLM instance
const model = new ChatOpenAI({
  modelName: process.env.LLM_MODEL || "gpt-4o-mini",
  temperature: 0.1,
  maxTokens: 100,
});

// Create the query transformation prompt following LangChain best practices
const queryTransformPrompt = ChatPromptTemplate.fromMessages([
  new MessagesPlaceholder("messages"),
  [
    "user",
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

// Create the transformation chain
export const queryTransformChain = queryTransformPrompt
  .pipe(model)
  .pipe(new StringOutputParser());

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
  const contextString = context.personId 
    ? `Person: ${context.name || ''} (${context.dates || ''})`
    : context.artworkId
    ? `Artwork: ${context.title || ''} by ${context.artist || ''}`
    : '';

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
    if (/\b(artwork|art|piece|work)\b/i.test(originalQuery) && 
        /\b(in|at|from|located|where)\s+/i.test(originalQuery)) {
      fallback += ' sculpture';
    }
    
    return fallback;
  }
}
