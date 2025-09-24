'use client';

/**
 * @fileoverview Reusable chat container component
 *
 * Provides a complete chat interface with message history, loading states,
 * citations, and configurable composer rendering. Used across different
 * chat contexts in the application.
 *
 * @module ui/shared/chat-container
 */

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { buildApiUrl } from '@/app/lib/utils/api-url';
import React, { useMemo, useState } from 'react';
import { CitationsFootnotes } from '../artworks/citations-footnotes';
import { MessageBubble } from '../artworks/message-bubble';
import { ThreadViewport } from '../artworks/thread-viewport';
import { TurnArticle } from '../artworks/turn-article';
import type { ChatMessage, Citation, Turn } from '../artworks/types';

/**
 * Props for the ChatContainer component
 */
interface ChatContainerProps {
  /** API endpoint path for chat requests */
  readonly endpointPath: string;
  /** Context information for the RAG request */
  readonly context: {
    /** Type of context (artwork, person, or general) */
    type: 'artwork' | 'person' | 'general';
    /** Entity ID (required for artwork/person contexts) */
    id?: string;
    /** Language preference */
    lang?: 'en' | 'de';
  };
  /** Function that renders the message composer component */
  readonly renderComposer: (args: {
    /** Function to send a new message */
    readonly ask: (content: string) => void;
    /** Whether a request is currently in progress */
    readonly isLoading: boolean;
  }) => React.ReactNode;
  /** Optional CSS class for the wrapper */
  readonly wrapperClassName?: string;
  /** Optional inline styles for the wrapper */
  readonly wrapperStyle?: React.CSSProperties;
}

/**
 * Reusable chat container component with message history and composer.
 *
 * Features:
 * - Message history with user/assistant turns
 * - Loading states with localized "thinking" messages
 * - Citation display for assistant responses
 * - Configurable composer rendering
 * - Error handling and display
 * - Conversation history tracking (last 8 messages)
 *
 * @param props - Component properties
 * @returns JSX element containing the complete chat interface
 *
 * @example
 * ```tsx
 * <ChatContainer
 *   endpointPath="/api/chat/artworks"
 *   renderComposer={({ ask, isLoading }) => (
 *     <MessageComposer
 *       onSubmit={ask}
 *       disabled={isLoading}
 *       placeholder="Ask about this artwork..."
 *     />
 *   )}
 *   wrapperClassName="chat-wrapper"
 * />
 * ```
 */
export function ChatContainer({
  endpointPath,
  context,
  renderComposer,
  wrapperClassName,
  wrapperStyle,
}: ChatContainerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<string>('');
  const { locale, t } = useTranslations();

  const turns: Turn[] = useMemo(
    () => [
      ...messages.map(msg => ({
        id: msg.id,
        role: msg.isUser ? ('user' as const) : ('assistant' as const),
        message: msg,
      })),
      ...(isChatLoading
        ? [
            {
              id: 'loading',
              role: 'assistant' as const,
              message: {
                id: 'loading',
                content: loadingStage || t('common.thinking', 'Thinking…'),
                isUser: false,
                timestamp: new Date(),
              } as ChatMessage,
            },
          ]
        : []),
    ],
    [messages, isChatLoading, loadingStage, t]
  );

  /**
   * Sends a user message and fetches AI response.
   * Manages loading states, error handling, and message history.
   *
   * @param content - The user's message content
   */
  async function ask(content: string) {
    const userMessage: ChatMessage = {
      id:
        typeof crypto !== 'undefined'
          ? crypto.randomUUID()
          : Math.random().toString(36).substring(2, 15),
      content,
      isUser: true,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setIsChatLoading(true);

    const currentLang = locale;

    try {
      const history = messages.slice(-8).map(m => ({
        role: m.isUser ? 'user' : 'assistant',
        content: m.content,
      }));

      const res = await fetch(buildApiUrl(endpointPath, currentLang), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          q: content,
          context: {
            ...context,
            lang: currentLang,
          },
          history,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      const json = (await res.json()) as {
        answer: string;
        citations: Citation[];
      };

      const aiMessage: ChatMessage = {
        id:
          typeof crypto !== 'undefined'
            ? crypto.randomUUID()
            : Math.random().toString(36).substring(2, 15),
        content: json.answer || '(No answer)',
        isUser: false,
        timestamp: new Date(),
        citations: json.citations || [],
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (err: any) {
      const aiError: ChatMessage = {
        id:
          typeof crypto !== 'undefined'
            ? crypto.randomUUID()
            : Math.random().toString(36).substring(2, 15),
        content: `Sorry, I ran into an error: ${err?.message || err}`,
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiError]);
    } finally {
      setIsChatLoading(false);
      setLoadingStage('');
    }
  }

  return (
    <div className={wrapperClassName} style={wrapperStyle}>
      {turns.length > 0 && (
        <ThreadViewport>
          {turns.map(t => (
            <TurnArticle key={t.id} role={t.role} id={t.id}>
              <MessageBubble message={t.message} />
              {!t.message.isUser && t.message.citations?.length ? (
                <CitationsFootnotes citations={t.message.citations} />
              ) : null}
            </TurnArticle>
          ))}
        </ThreadViewport>
      )}

      {renderComposer({ ask, isLoading: isChatLoading })}
    </div>
  );
}
