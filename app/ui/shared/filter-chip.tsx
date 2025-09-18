/**
 * @fileoverview Filter chip component for active filters and search terms
 *
 * Displays active filters with clear buttons in a pill-shaped UI element.
 * Supports different variants and optional counts for filter results.
 *
 * @module ui/shared/filter-chip
 */

import {
  ActionIcon,
  Box,
  Group,
  Text,
  useMantineColorScheme,
} from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { ReactNode } from 'react';

/**
 * Props for the FilterChip component
 */
interface FilterChipProps {
  /** Optional icon to display before the label */
  icon?: ReactNode;
  /** Text label for the filter */
  label: string;
  /** Optional count to show in parentheses after the label */
  count?: number;
  /** Callback fired when the clear (X) button is clicked */
  onClear: () => void;
  /** Visual variant of the chip */
  variant?: 'default' | 'search' | 'filter';
}

/**
 * Filter chip component for displaying active filters and search terms.
 *
 * Features:
 * - Pill-shaped design with clear button
 * - Theme-aware styling (light/dark mode)
 * - Optional result counts
 * - Multiple variants (default, search, filter)
 * - Built-in search icon for search variant
 *
 * @param props - Component properties
 * @returns JSX element containing the filter chip
 *
 * @example
 * ```tsx
 * // Basic filter chip
 * <FilterChip
 *   label="Paintings"
 *   count={42}
 *   onClear={() => clearFilter('type')}
 * />
 *
 * // Search chip with built-in icon
 * <FilterChip
 *   label="Pablo Picasso"
 *   variant="search"
 *   onClear={() => clearSearch()}
 * />
 *
 * // Custom icon filter
 * <FilterChip
 *   icon={<IconCalendar size={18} />}
 *   label="1900-1950"
 *   count={15}
 *   onClear={() => clearDateFilter()}
 * />
 * ```
 */
export function FilterChip({
  icon,
  label,
  count,
  onClear,
  variant = 'default',
}: FilterChipProps) {
  const { colorScheme } = useMantineColorScheme();

  /**
   * Formats the display text, optionally including count in parentheses.
   */
  const getDisplayText = () => {
    if (count !== undefined) {
      return `${label} (${count})`;
    }
    return label;
  };

  /**
   * Returns the appropriate icon based on variant or custom icon prop.
   */
  const getIcon = () => {
    if (icon) return icon;
    if (variant === 'search') {
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ color: 'var(--mantine-color-gray-6)' }}
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
      );
    }
    return null;
  };

  return (
    <Box
      style={{
        backgroundColor:
          colorScheme === 'dark' ? 'var(--mantine-color-dark-6)' : 'white',
        borderRadius: '9999px',
        padding: '8px 16px',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <Group gap="xs" wrap="nowrap">
        {getIcon()}
        <Text
          size="md"
          fw={500}
          style={{
            color:
              colorScheme === 'dark' ? 'white' : 'var(--mantine-color-gray-9)',
          }}
        >
          {getDisplayText()}
        </Text>
        <ActionIcon
          size="sm"
          variant="subtle"
          radius="xl"
          color="gray"
          onClick={onClear}
          style={{
            marginLeft: '4px',
          }}
        >
          <IconX size={16} />
        </ActionIcon>
      </Group>
    </Box>
  );
}
