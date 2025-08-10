'use client';

import { useState } from 'react';
import { 
  Modal, 
  Button, 
  Group, 
  Stack, 
  Text,
  Box
} from '@mantine/core';
import { IconFilter } from '@tabler/icons-react';

interface ArtistsFiltersModalProps {
  // Removed nationality and gender props as they're no longer needed
}

export function ArtistsFiltersModal({}: ArtistsFiltersModalProps) {
  const [opened, setOpened] = useState(false);

  const hasActiveFilters = false; // No filters to show

  return (
    <>
      <Button
        variant={hasActiveFilters ? "filled" : "outline"}
        leftSection={<IconFilter size={16} />}
        onClick={() => setOpened(true)}
        color={hasActiveFilters ? "blue" : undefined}
      >
        Filter
        {hasActiveFilters && (
          <Box ml={8} bg="white" c="blue" px={6} py={2} style={{ borderRadius: 10, fontSize: 12 }}>
            0
          </Box>
        )}
      </Button>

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
