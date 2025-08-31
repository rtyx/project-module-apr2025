'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { buildApiUrl, getSafeLocale } from '@/app/lib/utils/api-url';
import { useMantineColorScheme } from '@mantine/core';
import { useEffect, useState } from 'react';
import styles from './cloud-background.module.css';

interface CloudBackgroundProps {
  /** The ID of the artwork to use for the cloud background (e.g., "2742") */
  artworkId: string;
  /** Additional CSS classes */
  className?: string;
  /** Opacity of the background image (0-1) */
  opacity?: number;
  /** Whether to apply blur effect */
  blur?: boolean;
  /** Whether to show the gradient overlay */
  showGradient?: boolean;
  /** Children to render on top of the background */
  children?: React.ReactNode;
}

export function CloudBackground({
  artworkId,
  className = '',
  opacity = 0.5,
  blur = true,
  showGradient = true,
  children,
}: CloudBackgroundProps) {
  const { colorScheme } = useMantineColorScheme();
  const { locale } = useTranslations();
  const [cloudBackgroundUrl, setCloudBackgroundUrl] = useState<string | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchCloudBackground = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(
          buildApiUrl(`cloud-backgrounds/${artworkId}`, getSafeLocale(locale))
        );

        if (!response.ok) {
          throw new Error(
            `Failed to fetch cloud background: ${response.status}`
          );
        }

        const data = await response.json();

        if (!cancelled) {
          setCloudBackgroundUrl(data.cloudBackgroundUrl);
        }
      } catch (err) {
        console.error('Error fetching cloud background:', err);
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unknown error');
          // Fallback to local path if S3 fails
          setCloudBackgroundUrl(`/cloud-overlays/${artworkId}.webp`);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchCloudBackground();

    return () => {
      cancelled = true;
    };
  }, [artworkId, locale]);

  const finalOpacity = colorScheme === 'dark' ? opacity * 0.6 : opacity;

  return (
    <div className={`${styles.container} ${className}`}>
      <picture className={styles.backgroundPicture}>
        {cloudBackgroundUrl && (
          <>
            <source type="image/webp" srcSet={cloudBackgroundUrl} />
            <img
              className={`${styles.backgroundImage} ${blur ? styles.blurred : ''}`}
              style={{
                opacity: isLoading ? 0 : finalOpacity,
                transition: 'opacity 0.3s ease-in-out',
              }}
              alt=""
              aria-hidden="true"
              loading="eager"
              fetchPriority="high"
              src={cloudBackgroundUrl}
              onLoad={() => setIsLoading(false)}
              onError={() => {
                console.warn(
                  `Failed to load cloud background for artwork ${artworkId}`
                );
                setError('Failed to load background');
              }}
            />
          </>
        )}
        {showGradient && (
          <div
            className={`${styles.gradient} ${
              colorScheme === 'dark'
                ? styles.gradientDark
                : styles.gradientLight
            }`}
          />
        )}
      </picture>
      {children && <div className={styles.content}>{children}</div>}
    </div>
  );
}
