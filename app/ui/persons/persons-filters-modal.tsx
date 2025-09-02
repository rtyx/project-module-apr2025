'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { FilterButton } from '@/app/ui/button';
import { Button, Group, Modal, Radio, Stack, Text } from '@mantine/core';
import { useState } from 'react';

interface PersonsFiltersModalProps {
  sort?: string;
  onSortChange?: (sort: string) => void;
}

export function PersonsFiltersModal({ sort = 'last_modified_sml desc', onSortChange }: PersonsFiltersModalProps) {
  const [opened, setOpened] = useState(false);
  const { t } = useTranslations();

  const hasActiveFilters = sort !== 'last_modified_sml desc';

  const handleSortChange = (value: string) => {
    onSortChange?.(value);
  };

  return (
    <>
      <FilterButton onClick={() => setOpened(true)} />

      <Modal
        opened={opened}
        onClose={() => setOpened(false)}
        size="md"
        withCloseButton={false}
      >
        <Stack gap="lg">
          <Text size="lg" fw={500}>
            {t('sorting.title', 'Sortierung')}
          </Text>
          
          <Radio.Group
            value={sort}
            onChange={handleSortChange}
          >
            <Stack gap="sm">
              <Radio 
                value="last_modified_sml desc" 
                label={t('sorting.default', 'Sortierung')}
              />
              <Radio 
                value="name_en_s asc" 
                label={t('sorting.nameAsc', 'Personen (A - Z)')}
              />
              <Radio 
                value="name_en_s desc" 
                label={t('sorting.nameDesc', 'Personen (Z - A)')}
              />
              <Radio 
                value="birth_year_n desc" 
                label={t('sorting.birthYearDesc', 'Geburtsjahr (absteigend)')}
              />
              <Radio 
                value="birth_year_n asc" 
                label={t('sorting.birthYearAsc', 'Geburtsjahr (aufsteigend)')}
              />
            </Stack>
          </Radio.Group>

          <Group justify="center" mt="xl">
            <Button onClick={() => setOpened(false)}>
              {t('common.close', 'Schließen')}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
