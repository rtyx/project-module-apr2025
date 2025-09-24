'use client';

import React from 'react';
import styles from './artwork-composer.module.css';

interface TurnArticleProps {
  readonly role: 'user' | 'assistant';
  readonly id: string;
  readonly children: React.ReactNode;
}

export function TurnArticle({ role, id, children }: TurnArticleProps) {
  return (
    <article className={styles.turnArticle} data-role={role} data-turn-id={id}>
      {children}
    </article>
  );
}
