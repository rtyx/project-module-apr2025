import { answerRag } from '@/rag';
import type { Lang } from '@/rag/types';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export type ContextType = 'artwork' | 'person' | 'general';

export interface RAGRequest {
  q: string;
  context: {
    type: ContextType;
    id?: string;
    lang?: Lang;
  };
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  k?: number;
  maxContextTokens?: number;
  filters?: Record<string, any>;
  sessionId?: string;
}

interface ConversationContext {
  entityType: ContextType;
  entityId?: string;
  recentTopics: string[];
  conversationFlow: Array<{ role: string; content: string; intent?: string }>;
}

// Smart conversation manager
class ConversationManager {
  static buildContext(
    query: string,
    context: { type: ContextType; id?: string },
    history: Array<{ role: string; content: string }>
  ): ConversationContext {
    const recentMessages = history.slice(-6);
    const recentTopics = this.extractTopics(recentMessages);

    return {
      entityType: context.type,
      entityId: context.id,
      recentTopics,
      conversationFlow: recentMessages.map(msg => ({
        ...msg,
        intent: this.detectIntent(msg.content),
      })),
    };
  }

  static extractTopics(messages: Array<{ role: string; content: string }>): string[] {
    const topics = new Set<string>();
    const topicKeywords = [
      'artist',
      'author',
      'creator',
      'painter',
      'sculptor',
      'artwork',
      'painting',
      'sculpture',
      'piece',
      'work',
      'museum',
      'gallery',
      'exhibition',
      'collection',
      'style',
      'movement',
      'technique',
      'material',
      'medium',
      'date',
      'year',
      'period',
      'born',
      'died',
      'created',
      'location',
      'birthplace',
      'origin',
      'nationality',
      'price',
      'value',
      'worth',
      'dimensions',
      'size',
      'provenance',
      'history',
      'background',
      'story',
    ];

    messages.forEach(msg => {
      const content = msg.content.toLowerCase();
      topicKeywords.forEach(keyword => {
        if (content.includes(keyword)) {
          topics.add(keyword);
        }
      });
    });

    return Array.from(topics);
  }

  static detectIntent(message: string): string {
    const msg = message.toLowerCase().trim();

    // Social interactions
    if (/^(hi|hello|hey|good morning|good afternoon|hallo|guten tag)/.test(msg)) return 'greeting';
    if (/^(thanks|thank you|danke|merci|gracias)/.test(msg)) return 'gratitude';
    if (/^(bye|goodbye|see you|auf wiedersehen)/.test(msg)) return 'farewell';

    // Casual acknowledgments and small talk
    if (
      /^(oh okay|okay|ok|alright|i see|got it|cool|nice|interesting|right|yeah sure|sure|yeah|yep|dude|man)\.?$/i.test(
        msg
      )
    )
      return 'acknowledgment';
    if (/^(hmm|hm|ah|oh|well)\.?$/i.test(msg)) return 'acknowledgment';

    // Artwork inquiry patterns - much more comprehensive
    if (/^(what.*this|what.*artwork|what.*piece|what.*work)/.test(msg)) return 'artwork_inquiry';
    if (/tell me about.*artwork|describe.*artwork|about.*artwork/.test(msg))
      return 'artwork_inquiry';

    // Artist inquiry patterns - much more comprehensive
    if (/^(who.*author|who.*artist|who.*creator|who.*painter|who.*made|who.*created)/.test(msg))
      return 'artist_inquiry';
    if (/tell me about.*author|tell me about.*artist|about.*artist/.test(msg))
      return 'artist_inquiry';

    // Artist-related inquiries (museums, institutions, broader context)
    if (/tell me about.*[A-Z][a-z]+$/.test(msg)) return 'artist_inquiry'; // "Tell me about Chillida"
    if (/.*museum|.*gallery|.*foundation|.*institute/.test(msg)) return 'artist_inquiry'; // Any museum/institution query

    // Location inquiry patterns
    if (
      /where.*see|where.*located|where.*museum|where.*gallery|where.*displayed|on display|on view/.test(
        msg
      )
    )
      return 'location_inquiry';

    // Subject inquiry patterns
    if (/who.*person.*painting|who.*depicted|who.*subject|who.*shown/.test(msg))
      return 'subject_inquiry';

    // Status inquiry patterns
    if (/.*author.*alive|.*artist.*alive|.*still alive|.*dead|.*died/.test(msg))
      return 'status_inquiry';

    // Provenance inquiry patterns
    if (/provenance|history.*artwork|origin.*artwork|collection|acquired/.test(msg))
      return 'provenance_inquiry';

    // Material inquiry patterns
    if (/material|made of|technique|medium|dimensions|size|inscription/.test(msg))
      return 'material_inquiry';

    // Follow-up intents
    if (/^(where|when|how|what|who|why)\??$/.test(msg)) return 'ambiguous_followup';
    if (/^(more|tell me more|details)/.test(msg)) return 'elaboration_request';

    return 'general_inquiry';
  }

  static enhanceQuery(
    originalQuery: string,
    conversationContext: ConversationContext,
    lang: string = 'en'
  ): { query: string; systemPrompt: string } {
    const intent = this.detectIntent(originalQuery);
    const lastMessages = conversationContext.conversationFlow.slice(-4);

    // Handle social interactions
    if (intent === 'greeting') {
      return {
        query: originalQuery,
        systemPrompt: `User is greeting you. Respond warmly and offer help with artwork or artist information. Keep it conversational and friendly.`,
      };
    }

    if (intent === 'gratitude') {
      return {
        query: originalQuery,
        systemPrompt: `User is thanking you. Respond graciously and offer to help with anything else about the ${conversationContext.entityType}.`,
      };
    }

    if (intent === 'acknowledgment') {
      return {
        query: originalQuery,
        systemPrompt: `User made a casual acknowledgment ("${originalQuery}"). Respond naturally and offer to continue helping with the ${conversationContext.entityType} or ask if they have other questions.`,
      };
    }

    // Handle ambiguous follow-ups with conversation awareness
    if (intent === 'ambiguous_followup') {
      const conversationSummary = lastMessages.map(m => `${m.role}: ${m.content}`).join('\n');

      const contextualInterpretations = this.generateContextualInterpretations(
        originalQuery,
        conversationContext
      );

      return {
        query: contextualInterpretations.join(' '),
        systemPrompt: `CONVERSATION CONTEXT:
${conversationSummary}

The user asked "${originalQuery}" which is ambiguous. Based on our conversation about this ${conversationContext.entityType}, they likely mean one of:
${contextualInterpretations.map(i => `• ${i}`).join('\n')}

Recent topics discussed: ${conversationContext.recentTopics.join(', ')}

Provide a comprehensive answer that addresses the most likely interpretation(s) based on the conversation flow. Be conversational and natural.`,
      };
    }

    // Handle elaboration requests
    if (intent === 'elaboration_request') {
      return {
        query: `more information details about ${conversationContext.entityType} ${conversationContext.recentTopics.join(' ')}`,
        systemPrompt: `User wants more details about our previous discussion. Recent topics: ${conversationContext.recentTopics.join(', ')}. Provide deeper information while maintaining conversational flow.`,
      };
    }

    // Handle specific art inquiries with conversation awareness
    const enhancedQuery = this.addConversationalContext(originalQuery, conversationContext);

    return {
      query: enhancedQuery,
      systemPrompt:
        conversationContext.recentTopics.length > 0
          ? `Conversation context: We've been discussing ${conversationContext.recentTopics.join(', ')}. Answer naturally and conversationally.`
          : 'Answer naturally and conversationally.',
    };
  }

  static generateContextualInterpretations(query: string, context: ConversationContext): string[] {
    const q = query.toLowerCase().trim();
    const interpretations: string[] = [];
    const topics = context.recentTopics;

    if (q.match(/^where\??$/)) {
      if (context.entityType === 'artwork') {
        interpretations.push('Where is the artwork currently located or displayed');
        if (topics.includes('artist') || topics.includes('author')) {
          interpretations.push('Where was the artist born or lived');
        }
      } else if (context.entityType === 'person') {
        interpretations.push('Where was this person born or lived');
        if (topics.includes('artwork')) {
          interpretations.push('Where can you see their artworks');
        }
      }
    }

    if (q.match(/^when\??$/)) {
      if (topics.includes('created') || topics.includes('artwork')) {
        interpretations.push('When was the artwork created');
      }
      if (topics.includes('born') || topics.includes('artist')) {
        interpretations.push('When was the artist born or died');
      }
    }

    if (q.match(/^who\??$/)) {
      if (context.entityType === 'artwork') {
        interpretations.push('Who created or owns the artwork');
      }
    }

    if (interpretations.length === 0) {
      interpretations.push(`More information about the ${context.entityType}`);
    }

    return interpretations;
  }

  static addConversationalContext(query: string, context: ConversationContext): string {
    if (context.recentTopics.length === 0) return query;

    // Add relevant context terms to help with search
    const contextTerms = context.recentTopics.slice(0, 3).join(' ');
    return `${query} ${contextTerms}`;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as RAGRequest;
    const q = String(body?.q ?? '').trim();

    if (!q) {
      return NextResponse.json({ error: 'Empty query' }, { status: 400 });
    }

    if (!body.context || !body.context.type) {
      return NextResponse.json(
        {
          error: 'Context with type is required',
        },
        { status: 400 }
      );
    }

    const { q: query, context, history = [], k, maxContextTokens, filters = {} } = body;
    const lang = context.lang || 'en';

    // Build conversation context for intelligent handling
    const conversationContext = ConversationManager.buildContext(query, context, history);

    // Enhance query with conversational intelligence
    const { query: enhancedQuery } = ConversationManager.enhanceQuery(
      query,
      conversationContext,
      lang
    );

    // Enhanced history with conversation context added as metadata
    const enhancedHistory =
      history.length > 0 && conversationContext.recentTopics.length > 0
        ? [
            ...history,
            {
              role: 'assistant' as const,
              content: `[Context: Recent conversation covered ${conversationContext.recentTopics.join(', ')}]`,
            },
          ]
        : history;

    // Smart filtering: When viewing a specific artwork/person, we need to search:
    // 1. The specific entity (artwork/person)
    // 2. Related entities (artist for artwork, works for person)
    // 3. External sources about those entities
    let searchFilters: Record<string, any> = {
      ...filters,
      lang,
    };

    if (context.type === 'general') {
      // General context - search everything
      searchFilters.type = ['artwork', 'person', 'external'];
    } else if (context.type === 'artwork' && context.id) {
      // For artwork context: search artwork + person + external docs
      // This allows finding info about the artist and external sources
      searchFilters.type = ['artwork', 'person', 'external'];
      // Use entity-specific filtering: find docs related to this artwork
      searchFilters.artworkIds = [parseInt(context.id)];
    } else if (context.type === 'person' && context.id) {
      // For person context: search person + external docs about that person
      searchFilters.type = ['person', 'external'];
      // Use entity-specific filtering: find docs related to this person
      searchFilters.personIds = [parseInt(context.id)];
    } else {
      // Fallback: search within the context type + external sources
      searchFilters.type = [context.type, 'external'];
      if (context.id) {
        // Apply entity-specific filtering based on context type
        if (context.type === 'artwork') {
          searchFilters.artworkIds = [parseInt(context.id)];
        } else if (context.type === 'person') {
          searchFilters.personIds = [parseInt(context.id)];
        }
      }
    }

    // Call RAG with enhanced context
    const result = await answerRag({
      q: enhancedQuery,
      lang,
      k,
      maxContextTokens,
      filters: searchFilters,
      history: enhancedHistory,
      ...(context.type === 'artwork' && context.id
        ? {
            currentArtwork: {
              id: parseInt(context.id),
              title: '',
              artist: '',
              metadata: `Conversational context: ${conversationContext.recentTopics.join(', ')}`,
            },
          }
        : {}),
      ...(context.type === 'person' && context.id
        ? {
            currentPerson: {
              id: parseInt(context.id),
              name: '',
              dates: '',
              metadata: `Conversational context: ${conversationContext.recentTopics.join(', ')}`,
            },
          }
        : {}),
    });

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Internal error' }, { status: 500 });
  }
}
