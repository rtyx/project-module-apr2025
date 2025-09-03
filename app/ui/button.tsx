'use client';

import styles from '@/app/[lang]/artworks/[id]/artwork-detail.module.css';
import {
  ActionIcon,
  ActionIconProps,
  Button as MantineButton,
  MantineSize,
  useMantineColorScheme,
} from '@mantine/core';
import { IconArrowLeft, IconFilter } from '@tabler/icons-react';
import clsx from 'clsx';
import Link from 'next/link';
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export function Button({ children, className, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      className={clsx(
        'flex h-10 items-center rounded-lg bg-blue-500 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 active:bg-blue-600 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
        className
      )}
    >
      {children}
    </button>
  );
}

interface BackButtonProps {
  href: string;
  size?: ActionIconProps['size'];
  variant?: ActionIconProps['variant'];
  className?: string;
}

export function BackButton({
  href,
  size = 'md',
  variant = 'default',
  className: _className,
}: BackButtonProps) {
  const { colorScheme } = useMantineColorScheme();

  return (
    <Link href={href}>
      <ActionIcon
        variant={variant}
        size={size}
        className={styles.glassButton}
        data-dark={colorScheme === 'dark' || undefined}
      >
        <IconArrowLeft size={18} />
      </ActionIcon>
    </Link>
  );
}

interface FilterButtonProps {
  onClick: () => void;
  size?: MantineSize;
  variant?: 'subtle' | 'outline' | 'filled' | 'light' | 'default' | 'gradient';
  className?: string;
  hasActiveFilters?: boolean;
}

export function FilterButton({
  onClick,
  size = 'md',
  variant: _variant = 'subtle',
  className,
  hasActiveFilters: _hasActiveFilters = false,
}: FilterButtonProps) {
  const { colorScheme } = useMantineColorScheme();

  return (
    <MantineButton
      variant="subtle"
      onClick={onClick}
      size={size}
      radius="xl"
      p={0}
      w={40}
      h={40}
      style={{ minWidth: 'unset' }}
      className={className}
      styles={theme => ({
        root: {
          backgroundColor: colorScheme === 'dark' ? theme.black : theme.white,
          color: colorScheme === 'dark' ? theme.white : theme.black,
          '&:hover': {
            backgroundColor:
              colorScheme === 'dark'
                ? theme.colors.gray[8]
                : theme.colors.gray[1],
          },
        },
      })}
    >
      <IconFilter size={18} />
    </MantineButton>
  );
}
