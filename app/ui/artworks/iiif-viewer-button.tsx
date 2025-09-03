'use client';

import { ActionIcon, Tooltip } from '@mantine/core';
import { IconZoom } from '@tabler/icons-react';
import React from 'react';
import { useIIIFViewer } from '@/app/hooks/use-iiif-viewer';

interface IIIFViewerButtonProps {
  artworkId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?:
    | 'default'
    | 'filled'
    | 'light'
    | 'outline'
    | 'subtle'
    | 'transparent'
    | 'white';
  className?: string;
  showTooltip?: boolean;
  tooltipLabel?: string;
}

export function IIIFViewerButton({
  artworkId,
  size = 'md',
  variant = 'default',
  className,
  showTooltip = true,
  tooltipLabel = 'Hochauflösende Ansicht',
}: IIIFViewerButtonProps) {
  const { openViewer } = useIIIFViewer();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openViewer(artworkId);
  };

  const button = (
    <ActionIcon
      onClick={handleClick}
      variant={variant}
      size={size}
      className={className}
    >
      <IconZoom
        size={
          size === 'xs'
            ? 14
            : size === 'sm'
              ? 16
              : size === 'md'
                ? 18
                : size === 'lg'
                  ? 20
                  : 22
        }
      />
    </ActionIcon>
  );

  if (showTooltip) {
    return (
      <Tooltip label={tooltipLabel} position="top">
        {button}
      </Tooltip>
    );
  }

  return button;
}
