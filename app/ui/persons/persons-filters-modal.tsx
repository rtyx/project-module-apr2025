'use client';

import { useState } from 'react';
import { 
  Modal, 
  Button, 
  Group, 
  Stack, 
  Text
} from '@mantine/core';
import { FilterButton } from '@/app/ui/button';

interface PersonsFiltersModalProps {
  // Removed nationality and gender props as they're no longer needed
}

export function PersonsFiltersModal({}: PersonsFiltersModalProps) {
  const [opened, setOpened] = useState(false);

  const hasActiveFilters = false; // No filters to show

  return (
    <>
      <FilterButton onClick={() => setOpened(true)} />

      <Modal 
        opened={opened} 
        onClose={() => setOpened(false)}
        title="Filter"
        size="md"
      >
        <Stack gap="lg">
          <Text size="sm" c="dimmed" ta="center">
            Keine Filter verfügbar
          </Text>
          
          <Group justify="center" mt="xl">
            <Button onClick={() => setOpened(false)}>
              Schließen
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
