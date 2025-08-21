import { IconUser } from '@tabler/icons-react';
import { FilterChip } from '../shared';

interface PersonChipProps {
  personId: number | null;
  personName?: string;
  onClear: () => void;
}

export function PersonChip({ personId, personName, onClear }: PersonChipProps) {
  // Don't render if no person is selected
  if (personId === null) {
    return null;
  }

  const icon = (
    <IconUser
      size={18}
      style={{ color: 'var(--mantine-color-gray-6)' }}
    />
  );

  return (
    <FilterChip
      icon={icon}
      label={personName || `Person ${personId}`}
      onClear={onClear}
      variant="filter"
    />
  );
}
