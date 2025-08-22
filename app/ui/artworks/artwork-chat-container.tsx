'use client';

import { useState } from 'react';
import { ArtworkComposer } from './artwork-composer';
import { ThreadViewport } from './thread-viewport';
import { TurnArticle } from './turn-article';
import { MessageBubble } from './message-bubble';
import { ChatMessage, Turn } from './types';

interface ArtworkChatContainerProps {
  artworkId: string;
  artworkTitle?: string;
}

export function ArtworkChatContainer({ artworkId, artworkTitle }: ArtworkChatContainerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  const turns: Turn[] = [
    ...messages.map(msg => ({
      id: msg.id,
      role: msg.isUser ? 'user' as const : 'assistant' as const,
      message: msg
    })),
    ...(isChatLoading ? [{
      id: 'loading',
      role: 'assistant' as const,
      message: { id: 'loading', content: 'Thinking...', isUser: false, timestamp: new Date() }
    }] : [])
  ];

  return (
    <>
      {/* Chat Thread */}
      {turns.length > 0 && (
        <ThreadViewport>
          {turns.map(t => (
            <TurnArticle key={t.id} role={t.role} id={t.id}>
              <MessageBubble message={t.message} />
            </TurnArticle>
          ))}
        </ThreadViewport>
      )}

      {/* Chat Composer */}
      <ArtworkComposer 
        artworkId={artworkId}
        artworkTitle={artworkTitle}
        onSendMessage={(content) => {
          const userMessage: ChatMessage = {
            id: Date.now().toString(),
            content,
            isUser: true,
            timestamp: new Date(),
          };
          setMessages(prev => [...prev, userMessage]);
          setIsChatLoading(true);

          // Simulate AI response (replace with actual API call)
          setTimeout(() => {
            const aiMessage: ChatMessage = {
              id: (Date.now() + 1).toString(),
              content: `This is a response about the artwork "${artworkTitle || 'this piece'}". In a real implementation, this would be an AI-generated response based on the artwork's data and context.`,
              isUser: false,
              timestamp: new Date(),
            };
            setMessages(prev => [...prev, aiMessage]);
            setIsChatLoading(false);
          }, 1000);
        }}
        isLoading={isChatLoading}
      />
    </>
  );
}
