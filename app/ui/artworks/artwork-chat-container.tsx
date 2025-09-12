'use client';

import { ArtworkComposer } from './artwork-composer';
import { ChatContainer } from '../shared/chat-container';

interface ArtworkChatContainerProps {
  artworkId: string;
  artworkTitle?: string;
}

export function ArtworkChatContainer({
  artworkId,
  artworkTitle,
}: ArtworkChatContainerProps) {
  return (
    <ChatContainer
      endpointPath={`rag/answer/artwork/${encodeURIComponent(artworkId)}`}
      renderComposer={({ ask, isLoading }) => (
        <ArtworkComposer
          artworkId={artworkId}
          artworkTitle={artworkTitle}
          onSendMessage={content => void ask(content)}
          isLoading={isLoading}
        />
      )}
    />
  );
}
