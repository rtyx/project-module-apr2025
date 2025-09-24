'use client';

import { ChatContainer } from '../shared/chat-container';
import { ArtworkComposer } from './artwork-composer';

interface ArtworkChatContainerProps {
  readonly artworkId: string;
  readonly artworkTitle?: string;
}

export function ArtworkChatContainer({ artworkId, artworkTitle }: ArtworkChatContainerProps) {
  return (
    <ChatContainer
      endpointPath="rag/answer"
      context={{
        type: 'artwork',
        id: artworkId,
      }}
      renderComposer={({ ask, isLoading }) => (
        <ArtworkComposer
          artworkId={artworkId}
          artworkTitle={artworkTitle}
          onSendMessage={content => ask(content)}
          isLoading={isLoading}
        />
      )}
    />
  );
}
