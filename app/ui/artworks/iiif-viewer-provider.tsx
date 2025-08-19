'use client';

import { ReactNode } from 'react';
import { IIIFViewerModal } from './iiif-viewer-modal';
import { useIIIFViewer } from '@/app/hooks/use-iiif-viewer';

interface IIIFViewerProviderProps {
  children: ReactNode;
  currentArtworkId?: string; // Optional: if you want to restrict the viewer to a specific artwork
}

export function IIIFViewerProvider({
  children,
  currentArtworkId,
}: IIIFViewerProviderProps) {
  const { isViewerOpen, artworkId, closeViewer } = useIIIFViewer();

  // If currentArtworkId is provided, only show the viewer if it matches
  const shouldShowViewer =
    isViewerOpen &&
    artworkId &&
    (!currentArtworkId || artworkId === currentArtworkId);

  return (
    <>
      {children}

      {/* IIIF Viewer Modal */}
      {shouldShowViewer && (
        <IIIFViewerModal
          opened={isViewerOpen}
          onClose={closeViewer}
          artworkId={artworkId}
        />
      )}
    </>
  );
}
