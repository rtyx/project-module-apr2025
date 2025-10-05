'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { Box, Button, Group, Text, TextInput } from '@mantine/core';
import { IconSearch, IconX } from '@tabler/icons-react';

interface PersonsFiltersProps {
  readonly search: string;
  readonly onSearchChange: (value: string) => void;
  readonly isExploratoryMode: boolean;
}

export function PersonsFilters({ search, onSearchChange, isExploratoryMode }: PersonsFiltersProps) {
  const { t } = useTranslations();

  return (
    <Box>
      <Group justify="space-between" mb="md">
        <Text size="lg" fw={500}>
          {isExploratoryMode ? t('persons.filters.exploreAll') : t('persons.filters.searchArtists')}
        </Text>
        {search && (
          <Button
            variant="subtle"
            size="sm"
            leftSection={<IconX size={16} />}
            onClick={() => onSearchChange('')}
          >
            {t('persons.filters.clearSearch')}
          </Button>
        )}
      </Group>

      <TextInput
        placeholder={t('persons.filters.searchPlaceholder')}
        value={search}
        onChange={event => onSearchChange(event.currentTarget.value)}
        leftSection={<IconSearch size={16} />}
        size="md"
        radius="md"
      />
    </Box>
  );
}
