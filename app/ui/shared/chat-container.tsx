'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { buildApiUrl } from '@/app/lib/utils/api-url';
import React, { useMemo, useState } from 'react';
import { CitationsFootnotes } from '../artworks/citations-footnotes';
import { MessageBubble } from '../artworks/message-bubble';
import { ThreadViewport } from '../artworks/thread-viewport';
import { TurnArticle } from '../artworks/turn-article';
import type { ChatMessage, Citation, Turn } from '../artworks/types';

interface ChatContainerProps {
  endpointPath: string;
  renderComposer: (args: {
    ask: (content: string) => void;
    isLoading: boolean;
  }) => React.ReactNode;
  wrapperClassName?: string;
  wrapperStyle?: React.CSSProperties;
}

export function ChatContainer({
  endpointPath,
  renderComposer,
  wrapperClassName,
  wrapperStyle,
}: ChatContainerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<string>('');
  const { locale } = useTranslations();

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
                content: loadingStage || 'Thinking…',
                isUser: false,
                timestamp: new Date(),
              } as ChatMessage,
            },
          ]
        : []),
    ],
    [messages, isChatLoading, loadingStage]
  );

  async function ask(content: string) {
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      content,
      isUser: true,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setIsChatLoading(true);
    setLoadingStage('Processing your question...');

    const currentLang = locale;
    setLoadingStage('Searching for relevant information...');

    try {
      const history = messages.slice(-8).map(m => ({
        role: m.isUser ? 'user' : 'assistant',
        content: m.content,
      }));

      setLoadingStage('Generating response...');

      const res = await fetch(buildApiUrl(endpointPath, currentLang), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: content, lang: currentLang, history }),
      });
      if (!res.ok) throw new Error(await res.text());
      const json = (await res.json()) as {
        answer: string;
        citations: Citation[];
      };

      const aiMessage: ChatMessage = {
        id: crypto.randomUUID(),
        content: json.answer || '(No answer)',
        isUser: false,
        timestamp: new Date(),
        citations: json.citations || [],
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (err: any) {
      const aiError: ChatMessage = {
        id: crypto.randomUUID(),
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
