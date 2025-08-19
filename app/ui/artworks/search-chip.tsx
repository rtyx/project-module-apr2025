import {
  Group,
  Text,
  ActionIcon,
  Box,
  useMantineColorScheme,
} from '@mantine/core';
import { IconSearch, IconX } from '@tabler/icons-react';

interface SearchChipProps {
  searchTerm: string;
  resultCount: number;
  onClear: () => void;
}

export function SearchChip({
  searchTerm,
  resultCount,
  onClear,
}: SearchChipProps) {
  const { colorScheme } = useMantineColorScheme();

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
        <IconSearch
          size={18}
          style={{
            color: 'var(--mantine-color-gray-6)',
          }}
        />
        <Text
          size="md"
          fw={500}
          style={{
            color:
              colorScheme === 'dark' ? 'white' : 'var(--mantine-color-gray-9)',
          }}
        >
          {searchTerm} ({resultCount})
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
