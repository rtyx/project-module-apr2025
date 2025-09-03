'use client';

import { ActionIcon, Tooltip } from '@mantine/core';
import { IconHeart, IconHeartFilled } from '@tabler/icons-react';
import React from 'react';
import { useFavorites } from '@/app/lib/hooks/use-favorites';

interface FavoriteButtonProps {
  artworkId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?:
    | 'default'
    | 'filled'
    | 'light'
    | 'outline'
    | 'transparent'
    | 'subtle';
  className?: string;
  'data-dark'?: boolean | undefined;
}

export function FavoriteButton({
  artworkId,
  size = 'sm',
  variant = 'default',
  className,
  'data-dark': dataDark,
}: FavoriteButtonProps) {
  const { isFavorited, toggleFavorite, isLoaded } = useFavorites();

  const favorited = isFavorited(artworkId);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation if button is inside a link
    e.stopPropagation(); // Prevent event bubbling
    toggleFavorite(artworkId);
  };

  // Don't render until favorites are loaded to prevent flickering
  if (!isLoaded) {
    return (
      <ActionIcon
        variant={variant}
        size={size}
        disabled
        className={className}
        data-dark={dataDark}
      >
        <IconHeart size="1rem" />
      </ActionIcon>
    );
  }

  return (
    <Tooltip
      label={favorited ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'}
      position="top"
    >
      <ActionIcon
        variant={variant}
        size={size}
        onClick={handleClick}
        color={favorited ? 'red' : undefined}
        aria-label={
          favorited ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'
        }
        className={className}
        data-dark={dataDark}
      >
        {favorited ? (
          <IconHeartFilled size="1rem" />
        ) : (
          <IconHeart size="1rem" />
        )}
      </ActionIcon>
    </Tooltip>
  );
}
