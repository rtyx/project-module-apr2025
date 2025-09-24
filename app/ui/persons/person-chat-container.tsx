'use client';

import { ChatContainer } from '../shared/chat-container';
import { PersonComposer } from './person-composer';
import styles from './person-composer.module.css';

interface PersonChatContainerProps {
  readonly personId: string;
  readonly personName?: string;
}

export function PersonChatContainer({ personId, personName }: PersonChatContainerProps) {
  return (
    <ChatContainer
      endpointPath={`rag/answer/person/${encodeURIComponent(personId)}`}
      wrapperClassName={styles.composerContainer}
      wrapperStyle={{ height: '100%' }}
      renderComposer={({ ask, isLoading }) => (
        <PersonComposer
          personId={personId}
          personName={personName}
          onSendMessage={content => void ask(content)}
          isLoading={isLoading}
        />
      )}
    />
  );
}
