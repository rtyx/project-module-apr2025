'use client';

import { Text } from '@mantine/core';
import styles from './artwork-composer.module.css';
import { ChatMessage } from './types';

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  return (
    <div
      className={`${styles.message} ${
        message.isUser ? styles.userMessage : styles.botMessage
      }`}
    >
      <Text size="sm">{message.content}</Text>
      <Text size="xs" c="dimmed" mt={4}>
        {message.timestamp.toLocaleTimeString()}
      </Text>
    </div>
  );
}
