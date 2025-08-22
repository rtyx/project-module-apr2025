'use client';

import styles from './artwork-composer.module.css';

interface ThreadViewportProps {
  children: React.ReactNode;
}

export function ThreadViewport({ children }: ThreadViewportProps) {
  return (
    <div className={styles.threadViewport}>
      {children}
    </div>
  );
}
