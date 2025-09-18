'use client';

import { useEffect, useRef } from 'react';

/**
 * Custom hook for implementing infinite scroll using Intersection Observer
 *
 * Creates a sentinel element that triggers a callback when it becomes visible.
 * Commonly used for loading more content when users scroll near the bottom of a list.
 *
 * @param config - Configuration object
 * @param config.enabled - Whether the intersection observer is active
 * @param config.onIntersect - Callback fired when sentinel enters viewport
 * @param config.rootMargin - Margin around the root (default: '1000px')
 * @param config.threshold - Intersection threshold 0-1 (default: 0.1)
 *
 * @returns Object with sentinelRef to attach to a DOM element
 *
 * @example
 * ```tsx
 * const { sentinelRef } = useIntersectionLoadMore({
 *   enabled: hasMoreData && !isLoading,
 *   onIntersect: loadMoreItems,
 *   rootMargin: '500px'
 * });
 *
 * return (
 *   <div>
 *     {items.map(item => <ItemComponent key={item.id} item={item} />)}
 *     <div ref={sentinelRef} />
 *   </div>
 * );
 * ```
 */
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
