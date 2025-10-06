'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { useFavorites } from '@/app/lib/hooks/use-favorites';
import { ActionIcon, Tooltip } from '@mantine/core';
import { IconHeart, IconHeartFilled } from '@tabler/icons-react';
import React from 'react';

/**
 * Props for the FavoriteButton component
 */
interface FavoriteButtonProps {
  /** Unique artwork identifier */
  artworkId: string;
  /** Button size variant */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Button visual variant */
  variant?: 'default' | 'filled' | 'light' | 'outline' | 'transparent' | 'subtle';
  /** Additional CSS classes */
  className?: string;
  /** Dark mode indicator */
  'data-dark'?: boolean | undefined;
}

/**
 * Interactive favorite button for artwork items
 *
 * Provides a heart-shaped button that allows users to add/remove artworks
 * from their personal favorites collection. Uses localStorage for persistence
 * and includes proper accessibility attributes and visual feedback.
 *
 * Features:
 * - Visual state change (filled vs outline heart)
 * - Tooltip with action description
 * - Event propagation control for use in cards/links
 * - Loading state handling to prevent flickering
 * - Accessibility compliance with aria-labels
 *
 * @param props - Component configuration
 * @returns JSX.Element - Rendered favorite button with tooltip
 *
 * @example
 * ```tsx
 * <FavoriteButton
 *   artworkId="123"
 *   size="md"
 *   variant="transparent"
 * />
 * ```
 */
export function FavoriteButton({
  artworkId,
  size = 'sm',
  variant = 'default',
  className,
  'data-dark': dataDark,
}: FavoriteButtonProps) {
  const { isFavorited, toggleFavorite, isLoaded } = useFavorites();
  const { t } = useTranslations();

  const favorited = isFavorited(artworkId);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation if button is inside a link
    e.stopPropagation(); // Prevent event bubbling
    toggleFavorite(artworkId);
  };

  // Don't render until favorites are loaded to prevent flickering
  if (!isLoaded) {
    return (
      <ActionIcon variant={variant} size={size} disabled className={className} data-dark={dataDark}>
        <IconHeart size="1rem" />
      </ActionIcon>
    );
  }

  return (
    <Tooltip label={favorited ? t('favorites.remove') : t('favorites.add')} position="top">
      <ActionIcon
        data-testid="favorite-button"
        variant={variant}
        size={size}
        onClick={handleClick}
        color={favorited ? 'red' : undefined}
        aria-label={favorited ? t('favorites.remove') : t('favorites.add')}
        className={className}
        data-dark={dataDark}
      >
        {favorited ? <IconHeartFilled size="1rem" /> : <IconHeart size="1rem" />}
      </ActionIcon>
    </Tooltip>
  );
}
