'use client';

import { useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { buildApiUrl } from '@/app/lib/utils/api-url';
import { ArtworkComposer } from './artwork-composer';
import { CitationsFootnotes } from './citations-footnotes';
import { MessageBubble } from './message-bubble';
import { ThreadViewport } from './thread-viewport';
import { TurnArticle } from './turn-article';
import type { ChatMessage, Citation, Turn } from './types';

interface ArtworkChatContainerProps {
  artworkId: string;
  artworkTitle?: string;
}

export function ArtworkChatContainer({
  artworkId,
  artworkTitle,
}: ArtworkChatContainerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const pathname = usePathname();
  
  const lang = useMemo(() => {
    // Extract locale from pathname like /de/artworks/123 or /en/artworks/123
    const pathSegments = pathname?.split('/').filter(Boolean) || [];
    const locale = pathSegments[0];
    return locale === 'de' || locale === 'en' ? locale : 'de';
  }, [pathname]);

  const turns: Turn[] = [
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
              content: 'Thinking…',
              isUser: false,
              timestamp: new Date(),
            } as ChatMessage,
          },
        ]
      : []),
  ];

  async function ask(content: string) {
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      content,
      isUser: true,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setIsChatLoading(true);

    try {
      // Keep a rolling history of the last ~8 turns
      const turns = messages.slice(-8).map(m => ({
        role: m.isUser ? 'user' : 'assistant',
        content: m.content,
      }));

      const res = await fetch(
        buildApiUrl(`rag/answer/artwork/${encodeURIComponent(artworkId)}`, lang),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ q: content, lang, history: turns }),
        }
      );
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
    }
  }

  return (
    <>
      {/* Chat Thread */}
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

      {/* Chat Composer */}
      <ArtworkComposer
        artworkId={artworkId}
        artworkTitle={artworkTitle}
        onSendMessage={content => {
          void ask(content);
        }}
        isLoading={isChatLoading}
      />
    </>
  );
}
