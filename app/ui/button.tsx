/**
 * @fileoverview Reusable button components for the museum application.
 *
 * This module provides a collection of button components with consistent styling
 * and behavior patterns. Includes basic buttons, navigation buttons, and
 * specialized action buttons with theme-aware styling.
 *
 * Components:
 * - Button: Basic styled button with consistent appearance
 * - BackButton: Navigation button with arrow icon
 * - FilterButton: Specialized button for filter toggles
 *
 * @example
 * ```tsx
 * import { Button, BackButton, FilterButton } from '@/app/ui/button';
 *
 * // Basic button
 * <Button onClick={handleSubmit}>Submit</Button>
 *
 * // Navigation button
 * <BackButton href="/artworks" />
 *
 * // Filter toggle button
 * <FilterButton onClick={toggleFilters} hasActiveFilters={filtersActive} />
 * ```
 */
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

/** Props interface for the basic Button component */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  readonly children: React.ReactNode;
}

/**
 * Basic button component with consistent styling and accessibility features.
 *
 * Provides a blue-themed button with hover, focus, and disabled states.
 * Includes proper focus indicators and accessible styling patterns.
 *
 * @param children - Button content (text, icons, etc.)
 * @param className - Additional CSS classes to apply
 * @param rest - Standard HTML button attributes
 * @returns Styled button element
 *
 * @example
 * ```tsx
 * <Button onClick={() => console.log('clicked')} disabled={isLoading}>
 *   {isLoading ? 'Loading...' : 'Submit'}
 * </Button>
 * ```
 */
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

/** Props interface for the BackButton component */
interface BackButtonProps {
  /** URL to navigate to when clicked */
  readonly href: string;
  /** Size of the button icon */
  readonly size?: ActionIconProps['size'];
  /** Visual variant style */
  readonly variant?: ActionIconProps['variant'];
  /** Additional CSS classes */
  readonly className?: string;
}

/**
 * Navigation back button with arrow icon and glass-morphism styling.
 *
 * Provides a themed back navigation button that adapts to the current color scheme.
 * Uses Next.js Link for client-side navigation and includes glass-effect styling.
 *
 * @param href - Destination URL for navigation
 * @param size - Button size (default: 'md')
 * @param variant - Button variant (default: 'default')
 * @param className - Additional CSS classes (currently unused)
 * @returns Link-wrapped action icon button
 *
 * @example
 * ```tsx
 * // Navigate back to artworks list
 * <BackButton href="/en/artworks" size="lg" />
 *
 * // Navigate to homepage
 * <BackButton href="/en" />
 * ```
 */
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

/** Props interface for the FilterButton component */
interface FilterButtonProps {
  /** Function called when button is clicked */
  readonly onClick: () => void;
  /** Size of the button */
  readonly size?: MantineSize;
  /** Visual variant style (currently not used, always 'subtle') */
  readonly variant?: 'subtle' | 'outline' | 'filled' | 'light' | 'default' | 'gradient';
  /** Additional CSS classes */
  readonly className?: string;
  /** Whether filters are currently active (currently not used for styling) */
  readonly hasActiveFilters?: boolean;
}

/**
 * Specialized filter button with theme-aware styling and filter icon.
 *
 * Provides a circular button for toggling filters with adaptive colors based
 * on the current theme. Uses Mantine's theming system for consistent styling.
 *
 * @param onClick - Function to call when button is clicked
 * @param size - Button size (default: 'md')
 * @param variant - Visual variant (parameter exists but is currently ignored)
 * @param className - Additional CSS classes to apply
 * @param hasActiveFilters - Whether filters are active (parameter exists but not used for styling)
 * @returns Themed filter button with icon
 *
 * @example
 * ```tsx
 * // Filter toggle for artwork list
 * <FilterButton
 *   onClick={() => setFiltersOpen(true)}
 *   hasActiveFilters={Object.keys(activeFilters).length > 0}
 * />
 *
 * // Custom styled filter button
 * <FilterButton
 *   onClick={handleFilterToggle}
 *   size="lg"
 *   className="custom-filter-button"
 * />
 * ```
 */
export function FilterButton({
  onClick,
  size = 'md',
  variant: _variant = 'subtle', // Parameter exists but is ignored
  className,
  hasActiveFilters: _hasActiveFilters = false, // Parameter exists but not used for styling
}: FilterButtonProps) {
  const { colorScheme } = useMantineColorScheme();

  return (
    <MantineButton
      data-testid="filter-button"
      variant="subtle"
      onClick={onClick}
      size={size}
      radius="xl" // Circular button
      p={0}
      w={40}
      h={40}
      style={{ minWidth: 'unset' }} // Override Mantine's min-width
      className={className}
      styles={theme => ({
        root: {
          backgroundColor: colorScheme === 'dark' ? theme.black : theme.white,
          color: colorScheme === 'dark' ? theme.white : theme.black,
          '&:hover': {
            backgroundColor: colorScheme === 'dark' ? theme.colors.gray[8] : theme.colors.gray[1],
          },
        },
      })}
    >
      <IconFilter size={18} />
    </MantineButton>
  );
}
