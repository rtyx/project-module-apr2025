import { useMovements } from '@/app/lib/hooks/use-cached-data';
import { MultiSelect } from '@mantine/core';
import { IconBrush } from '@tabler/icons-react';

interface ArtisticMovementFilterProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export function ArtisticMovementFilter({
  value,
  onChange,
}: ArtisticMovementFilterProps) {
  const { data: movements, isLoading } = useMovements();

  const options =
    movements?.data?.map((movement: any) => movement?.name).filter(Boolean) ||
    [];

  return (
    <MultiSelect
      leftSection={<IconBrush />}
      leftSectionPointerEvents="none"
      clearable
      searchable
      hidePickedOptions
      placeholder="Kunstrichtung"
      value={value}
      onChange={onChange}
      data={options}
      comboboxProps={{ withinPortal: false }}
    />
  );
}
