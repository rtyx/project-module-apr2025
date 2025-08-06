import { MultiSelect } from '@mantine/core';

interface CategoryFilterProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  return (
    <MultiSelect
      placeholder="Kategorien"
      data={[]} // TODO: Populate with actual category data
      value={value}
      onChange={onChange}
      clearable
    />
  );
} 