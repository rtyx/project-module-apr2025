'use client';

/**
 * @fileoverview Hook for managing IIIF image viewer state
 *
 * Provides URL-based state management for the IIIF image viewer modal.
 * Maintains viewer open/close state and artwork ID in URL parameters
 * for shareable links and browser navigation support.
 *
 * @module hooks/use-iiif-viewer
 */

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

/**
 * Custom hook for managing IIIF image viewer state via URL parameters.
 *
 * Features:
 * - URL-based state management for shareable viewer links
 * - Scroll position preservation during state changes
 * - Clean URL parameter handling
 * - Browser navigation support
 *
 * @returns Object with viewer state and control functions
 *
 * @example
 * ```tsx
 * const { isViewerOpen, artworkId, openViewer, closeViewer } = useIIIFViewer();
 *
 * return (
 *   <>
 *     <button onClick={() => openViewer('12345')}>
 *       View High Resolution
 *     </button>
 *
 *     {isViewerOpen && (
 *       <IIIFViewer
 *         artworkId={artworkId}
 *         onClose={closeViewer}
 *       />
 *     )}
 *   </>
 * );
 * ```
 */
export function useIIIFViewer() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const isViewerOpen = searchParams.get('viewer') === 'open';
  const artworkId = searchParams.get('artworkId');

  /**
   * Opens the IIIF viewer for a specific artwork.
   * Updates URL parameters without triggering scroll reset.
   *
   * @param id - Artwork ID to display in viewer
   */
  const openViewer = useCallback(
    (id: string) => {
      const params = new URLSearchParams(searchParams);
      params.set('viewer', 'open');
      params.set('artworkId', id);

      // Use replace with scroll: false to prevent scroll reset
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [searchParams, router, pathname]
  );

  /**
   * Closes the IIIF viewer and removes viewer parameters from URL.
   * Preserves scroll position when updating URL.
   */
  const closeViewer = useCallback(() => {
    const params = new URLSearchParams(searchParams);
    params.delete('viewer');
    params.delete('artworkId');

    // Use replace with scroll: false to prevent scroll reset
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [searchParams, router, pathname]);

  return {
    isViewerOpen,
    artworkId,
    openViewer,
    closeViewer,
  };
}
