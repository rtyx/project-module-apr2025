'use client';

import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useCallback } from 'react';

export function useIIIFViewer() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const isViewerOpen = searchParams.get('viewer') === 'open';
  const artworkId = searchParams.get('artworkId');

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
