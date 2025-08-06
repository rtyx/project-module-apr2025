import { Select } from '@mantine/core';

interface ArtistFilterProps {
  value: string;
  onChange: (value: string) => void;
}

export function ArtistFilter({ value, onChange }: ArtistFilterProps) {
  return (
    <Select
      placeholder="Künstler"
      data={[]} // TODO: Populate with actual artist data
      value={value}
      onChange={(val) => onChange(val || '')}
      clearable
    />
  );
} 