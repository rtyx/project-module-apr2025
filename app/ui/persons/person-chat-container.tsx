'use client';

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

async function detectLanguage(text: string): Promise<'en' | 'de' | null> {
  if (text.trim().length < 3) return null;

  try {
    const response = await fetch('/api/detect-language', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });

    if (response.ok) {
      const result = await response.json();
      return result.language === 'de' || result.language === 'en'
        ? result.language
        : null;
    }
  } catch (error) {
    console.warn('Language detection API failed');
  }

  return null;
}

export function PersonChatContainer({
  personId,
  personName,
}: PersonChatContainerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [conversationLang, setConversationLang] = useState<'en' | 'de'>(() => {
    // Extract initial locale from pathname like /de/persons/123 or /en/persons/123
    if (typeof window !== 'undefined') {
      const pathSegments =
        window.location.pathname?.split('/').filter(Boolean) || [];
      const locale = pathSegments[0];
      return locale === 'de' || locale === 'en' ? locale : 'de';
    }
    return 'de';
  });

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
    // Detect language from user input
    const detectedLang = await detectLanguage(content);
    const currentLang = detectedLang || conversationLang;

    // Update conversation language if needed
    if (detectedLang && detectedLang !== conversationLang) {
      setConversationLang(detectedLang);
    }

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
