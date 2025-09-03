'use client';

import React, { ReactNode } from 'react';
import styles from './glass-container.module.css';

interface GlassContainerProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'dark' | 'light';
  blur?: 'sm' | 'md' | 'lg';
  opacity?: number;
}

export function GlassContainer({
  children,
  className = '',
  variant = 'default',
  blur = 'md',
  opacity = 0.25,
}: GlassContainerProps) {
  const containerClass = [
    styles.glass,
    styles[variant],
    styles[`blur-${blur}`],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      className={containerClass}
      style={{ '--glass-opacity': opacity } as React.CSSProperties}
    >
      {children}
    </article>
  );
}
