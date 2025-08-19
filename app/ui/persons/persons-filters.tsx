'use client';

import { Box, TextInput, Group, Button, Text } from '@mantine/core';
import { IconSearch, IconX } from '@tabler/icons-react';

interface PersonsFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  isExploratoryMode: boolean;
}

export function PersonsFilters({
  search,
  onSearchChange,
  isExploratoryMode,
}: PersonsFiltersProps) {
  return (
    <Box>
      <Group justify="space-between" mb="md">
        <Text size="lg" fw={500}>
          {isExploratoryMode
            ? 'Alle Künstler erkunden'
            : 'Künstler durchsuchen'}
        </Text>
        {search && (
          <Button
            variant="subtle"
            size="sm"
            leftSection={<IconX size={16} />}
            onClick={() => onSearchChange('')}
          >
            Suche löschen
          </Button>
        )}
      </Group>

      <TextInput
        placeholder="Nach Künstlernamen suchen..."
        value={search}
        onChange={event => onSearchChange(event.currentTarget.value)}
        leftSection={<IconSearch size={16} />}
        size="md"
        radius="md"
      />
    </Box>
  );
}
