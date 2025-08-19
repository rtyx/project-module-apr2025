'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Group,
  ActionIcon,
  LoadingOverlay,
  useMantineColorScheme,
  useMantineTheme,
} from '@mantine/core';
import {
  IconZoomIn,
  IconZoomOut,
  IconHome,
  IconMaximize,
  IconX,
} from '@tabler/icons-react';
import styles from './iiif-viewer.module.css';

// Dynamic import to avoid SSR issues
let OpenSeadragon: any = null;

interface IIIFViewerProps {
  artworkId: string;
  title?: string;
  className?: string;
  height?: number;
  showControls?: boolean;
  showFullscreenButton?: boolean;
  fallbackImageUrl?: string;
  forceFullscreenStyle?: boolean;
}

export function IIIFViewer({
  artworkId,
  title = 'Artwork',
  className,
  height = 600,
  showControls = true,
  showFullscreenButton = true,
  fallbackImageUrl,
  forceFullscreenStyle = false,
}: IIIFViewerProps) {
  const viewerRef = useRef<HTMLDivElement>(null);
  const osdViewerRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const theme = useMantineTheme();
  const { colorScheme } = useMantineColorScheme();

  // Ensure we're on the client side
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient || !viewerRef.current) return;

    const initializeViewer = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log('Initializing viewer for artwork:', artworkId);

        // Dynamic import OpenSeadragon
        if (!OpenSeadragon) {
          OpenSeadragon = (await import('openseadragon')).default;
        }

        // Check if we have a valid fallback image URL
        if (!fallbackImageUrl) {
          setError('No image available for this artwork');
          setIsLoading(false);
          return;
        }

        const viewer = OpenSeadragon({
          element: viewerRef.current!,
          tileSources: {
            type: 'image',
            url: fallbackImageUrl,
            crossOriginPolicy: 'Anonymous',
          },
          showNavigationControl: false,
          showNavigator: false,
          showRotationControl: false,
          showFlipControl: false,
          showFullPageControl: false,
          showHomeControl: false,
          showZoomControl: false,
          showSequenceControl: false,
          animationTime: 0.4,
          springStiffness: 15.0,
          visibilityRatio: 0.1,
          constrainDuringPan: true,
          maxZoomPixelRatio: 3,
          minZoomLevel: 0.1,
          maxZoomLevel: 8,
          zoomPerClick: 1.5,
          zoomPerScroll: 1.3,
          preserveImageSizeOnResize: true,
          homeFillsViewer: true,
          gestureSettingsMouse: {
            clickToZoom: false,
            dblClickToZoom: true,
            pinchToZoom: true,
            flickEnabled: true,
            flickMomentum: 0.25,
          },
          gestureSettingsTouch: {
            clickToZoom: false,
            dblClickToZoom: true,
            pinchToZoom: true,
            flickEnabled: true,
            flickMomentum: 0.25,
          },
        });

        viewer.addHandler('open', () => {
          console.log('Image opened successfully');
          setIsLoading(false);
          // Fit the image to the viewer
          setTimeout(() => {
            if (viewer.world.getItemCount() > 0) {
              viewer.viewport.goHome(true);
            }
          }, 100);
        });

        viewer.addHandler('open-failed', (event: any) => {
          console.error('Failed to load image:', event);
          setError('Failed to load the image');
          setIsLoading(false);
        });

        osdViewerRef.current = viewer;
      } catch (err) {
        console.error('Error initializing viewer:', err);
        setError(
          `Failed to load viewer: ${err instanceof Error ? err.message : 'Unknown error'}`
        );
        setIsLoading(false);
      }
    };

    initializeViewer();

    return () => {
      if (osdViewerRef.current) {
        try {
          osdViewerRef.current.destroy();
        } catch (e) {
          console.warn('Error destroying viewer:', e);
        }
        osdViewerRef.current = null;
      }
    };
  }, [isClient, artworkId, fallbackImageUrl]);

  const zoomIn = () => {
    if (osdViewerRef.current) {
      osdViewerRef.current.viewport.zoomBy(1.4);
    }
  };

  const zoomOut = () => {
    if (osdViewerRef.current) {
      osdViewerRef.current.viewport.zoomBy(0.7);
    }
  };

  const goHome = () => {
    if (osdViewerRef.current) {
      // Fit the image to the viewer while preserving aspect ratio
      const bounds = osdViewerRef.current.world.getItemAt(0).getBounds();
      osdViewerRef.current.viewport.fitBounds(bounds, true);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      viewerRef.current
        ?.requestFullscreen()
        .then(() => {
          setIsFullscreen(true);
        })
        .catch(err => {
          console.error('Error attempting to enable fullscreen:', err);
        });
    } else {
      document
        .exitFullscreen()
        .then(() => {
          setIsFullscreen(false);
        })
        .catch(err => {
          console.error('Error attempting to exit fullscreen:', err);
        });
    }
  };

  // Handle fullscreen change events
  useEffect(() => {
    if (!isClient) return;

    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [isClient]);

  // Don't render anything on server side
  if (!isClient) {
    return (
      <Box
        className={`${styles.loadingContainer} ${className || ''}`}
        style={{ height: `${height}px` }}
      >
        <LoadingOverlay
          visible={true}
          overlayProps={{ backgroundOpacity: 0.8 }}
          loaderProps={{ type: 'dots' }}
        />
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        className={`${styles.errorContainer} ${className || ''}`}
        style={{ height: `${height}px` }}
      >
        <div className={styles.errorContent}>
          <p className={styles.errorTitle}>Unable to load image viewer</p>
          <p className={styles.errorMessage}>{error}</p>
          <p className={styles.errorHint}>
            Check the browser console for more details
          </p>
        </div>
      </Box>
    );
  }

  const shouldUseFullscreenStyle = isFullscreen || forceFullscreenStyle;

  // Get theme-aware background color
  const backgroundColor =
    colorScheme === 'dark' ? theme.colors.dark[7] : theme.colors.gray[0];

  return (
    <Box
      className={`${styles.viewerContainer} ${shouldUseFullscreenStyle ? styles.viewerContainerFullscreen : ''} ${className || ''}`}
      style={{
        height: isFullscreen ? '100vh' : `${height}px`,
        width: isFullscreen ? '100vw' : '100%',
        backgroundColor: backgroundColor,
      }}
    >
      <LoadingOverlay
        visible={isLoading}
        overlayProps={{ backgroundOpacity: 0.8 }}
        loaderProps={{ type: 'dots' }}
      />

      {/* Custom controls overlay */}
      {showControls && !isLoading && (
        <Box className={styles.controlsOverlay}>
          <Group gap="xs">
            <ActionIcon
              variant="transparent"
              onClick={zoomIn}
              title="Zoom In"
              className={styles.controlButton}
            >
              <IconZoomIn size={18} />
            </ActionIcon>
            <ActionIcon
              variant="transparent"
              onClick={zoomOut}
              title="Zoom Out"
              className={styles.controlButton}
            >
              <IconZoomOut size={18} />
            </ActionIcon>
            <ActionIcon
              variant="transparent"
              onClick={goHome}
              title="Fit to Window"
              className={styles.controlButton}
            >
              <IconHome size={18} />
            </ActionIcon>
            {showFullscreenButton && (
              <ActionIcon
                variant="transparent"
                onClick={toggleFullscreen}
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                className={styles.controlButton}
              >
                {isFullscreen ? (
                  <IconX size={18} />
                ) : (
                  <IconMaximize size={18} />
                )}
              </ActionIcon>
            )}
          </Group>
        </Box>
      )}

      {/* OpenSeadragon container */}
      <div
        ref={viewerRef}
        className={`${styles.viewerElement} ${isLoading ? styles.viewerElementLoading : styles.viewerElementDefault}`}
        suppressHydrationWarning={true}
      />

      {/* Instructions overlay when not loading */}
      {!isLoading && !error && showControls && (
        <Box className={styles.instructionsOverlay}>
          Click and drag to pan • Scroll to zoom • Double-click to zoom in
        </Box>
      )}

      {/* Image attribution overlay */}
      {!isLoading && !error && (
        <Box className={styles.attributionOverlay}>Kunsthaus Zürich</Box>
      )}
    </Box>
  );
}
