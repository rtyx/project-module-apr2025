import {
    ActionIcon,
    Box,
    Group,
    Text,
    useMantineColorScheme,
} from '@mantine/core';
import { IconShield, IconX } from '@tabler/icons-react';

interface ProvenanceStatusesChipProps {
  provenanceStatuses: string[];
  onClear: () => void;
}

export function ProvenanceStatusesChip({
  provenanceStatuses,
  onClear,
}: ProvenanceStatusesChipProps) {
  // Don't render if no provenance statuses are selected
  if (!provenanceStatuses || provenanceStatuses.length === 0) {
    return null;
  }

  const { colorScheme } = useMantineColorScheme();

  const icon = (
    <IconShield size={18} style={{ color: 'var(--mantine-color-gray-6)' }} />
  );

  const formatProvenanceStatuses = () => {
    if (provenanceStatuses.length === 1) {
      return provenanceStatuses[0];
    }
    if (provenanceStatuses.length === 2) {
      return `${provenanceStatuses[0]}, ${provenanceStatuses[1]}`;
    }
    return `${provenanceStatuses[0]}, ${provenanceStatuses[1]} +${provenanceStatuses.length - 2}`;
  };

  return (
    <Box
      title={formatProvenanceStatuses()}
      style={{
        backgroundColor:
          colorScheme === 'dark' ? 'var(--mantine-color-dark-6)' : 'white',
        borderRadius: '9999px',
        padding: '8px 16px',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        maxWidth: '300px',
      }}
    >
      <Group gap="xs" wrap="nowrap" style={{ width: '100%' }}>
        {icon}
        <Text
          size="md"
          fw={500}
          style={{
            color:
              colorScheme === 'dark' ? 'white' : 'var(--mantine-color-gray-9)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
          }}
        >
          {formatProvenanceStatuses()}
        </Text>
        <ActionIcon
          size="sm"
          variant="subtle"
          radius="xl"
          color="gray"
          onClick={onClear}
          style={{
            marginLeft: '4px',
            flexShrink: 0,
          }}
        >
          <IconX size={16} />
        </ActionIcon>
      </Group>
    </Box>
  );
}
