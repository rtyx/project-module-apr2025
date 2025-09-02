import { usePersonName } from '@/app/lib/hooks/use-cached-data';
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

  // Fetch person name if not provided
  const { data: fetchedPersonName } = usePersonName(personId);

  const icon = (
    <IconUser size={18} style={{ color: 'var(--mantine-color-gray-6)' }} />
  );

  const displayName = personName || fetchedPersonName || `Person ${personId}`;

  return (
    <FilterChip
      icon={icon}
      label={displayName}
      onClear={onClear}
      variant="filter"
    />
  );
}
