'use client';

import React from 'react';
import styles from './artwork-composer.module.css';

interface ThreadViewportProps {
  readonly children: React.ReactNode;
}

export function ThreadViewport({ children }: ThreadViewportProps) {
  return <div className={styles.threadViewport}>{children}</div>;
}
