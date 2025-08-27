import {
  ActionIcon,
  Box,
  Group,
  Text,
  useMantineColorScheme,
} from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { ReactNode } from 'react';

interface FilterChipProps {
  icon?: ReactNode;
  label: string;
  count?: number;
  onClear: () => void;
  variant?: 'default' | 'search' | 'filter';
}

export function FilterChip({
  icon,
  label,
  count,
  onClear,
  variant = 'default',
}: FilterChipProps) {
  const { colorScheme } = useMantineColorScheme();

  const getDisplayText = () => {
    if (count !== undefined) {
      return `${label} (${count})`;
    }
    return label;
  };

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
