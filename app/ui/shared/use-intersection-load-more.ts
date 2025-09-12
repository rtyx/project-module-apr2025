'use client';

import { useEffect, useRef } from 'react';

export function useIntersectionLoadMore({
  enabled,
  onIntersect,
  rootMargin = '1000px',
  threshold = 0.1,
}: {
  enabled: boolean;
  onIntersect: () => void;
  rootMargin?: string;
  threshold?: number;
}) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) onIntersect();
      },
      { rootMargin, threshold }
    );

    const node = sentinelRef.current;
    if (node) observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, onIntersect, rootMargin, threshold]);

  return { sentinelRef } as const;
}
