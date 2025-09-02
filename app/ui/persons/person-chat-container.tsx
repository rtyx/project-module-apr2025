'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { buildApiUrl } from '@/app/lib/utils/api-url';
import { useState } from 'react';
import { CitationsFootnotes } from '../artworks/citations-footnotes';
import { MessageBubble } from '../artworks/message-bubble';
import { ThreadViewport } from '../artworks/thread-viewport';
import { TurnArticle } from '../artworks/turn-article';
import type { ChatMessage, Citation, Turn } from '../artworks/types';
import { PersonComposer } from './person-composer';
import styles from './person-composer.module.css';

interface PersonChatContainerProps {
  personId: string;
  personName?: string;
}



export function PersonChatContainer({
  personId,
  personName,
}: PersonChatContainerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<string>('');
  const { locale } = useTranslations();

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
              content: loadingStage || 'Thinking…',
              isUser: false,
              timestamp: new Date(),
            } as ChatMessage,
          },
        ]
      : []),
  ];

  async function ask(content: string) {
    // Optimistically add user message immediately for better UX
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      content,
      isUser: true,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setIsChatLoading(true);
    setLoadingStage('Processing your question...');

    // Use the current locale from the URL
    const currentLang = locale;

    setLoadingStage('Searching for relevant information...');

    try {
      // Keep a rolling history of the last ~8 turns
      const turns = messages.slice(-8).map(m => ({
        role: m.isUser ? 'user' : 'assistant',
        content: m.content,
      }));

      setLoadingStage('Generating response...');

      const res = await fetch(
        buildApiUrl(
          `rag/answer/person/${encodeURIComponent(personId)}`,
          currentLang
        ),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            q: content,
            lang: currentLang,
            history: turns,
          }),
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
      setLoadingStage('');
    }
  }

  return (
    <div className={styles.composerContainer} style={{ height: '100%' }}>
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
      <PersonComposer
        personId={personId}
        personName={personName}
        onSendMessage={content => {
          void ask(content);
        }}
        isLoading={isChatLoading}
      />
    </div>
  );
}
