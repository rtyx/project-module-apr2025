'use client';

import { Textarea } from '@mantine/core';
import React, { useState } from 'react';
import styles from './artwork-composer.module.css';

interface ArtworkComposerProps {
  readonly artworkId: string;
  readonly artworkTitle?: string;
  readonly onSendMessage: (content: string) => void;
  readonly isLoading: boolean;
}

export function ArtworkComposer({
  artworkId: _artworkId,
  artworkTitle: _artworkTitle,
  onSendMessage,
  isLoading,
}: ArtworkComposerProps) {
  const [inputValue, setInputValue] = useState('');

  const handleSendMessage = () => {
    if (!inputValue.trim() || isLoading) return;

    onSendMessage(inputValue.trim());
    setInputValue('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className={styles.composerContainer}>
      {/* Chat Input - Sticky at bottom */}
      <div className={styles.chatInputContainer}>
        <div className={styles.chatInputWrapper}>
          <Textarea
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Ask about this artwork..."
            autosize
            minRows={1}
            maxRows={4}
            className={styles.chatInput}
            classNames={{
              input: styles.chatInput,
              wrapper: styles.mantineWrapper,
            }}
            disabled={isLoading}
          />
        </div>
      </div>
    </div>
  );
}
