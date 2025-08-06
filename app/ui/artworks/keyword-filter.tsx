import { MultiSelect } from '@mantine/core';

interface KeywordFilterProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export function KeywordFilter({ value, onChange }: KeywordFilterProps) {
  return (
    <MultiSelect
      placeholder="Schlagwörter"
      data={[]} // TODO: Populate with actual keyword data
      value={value}
      onChange={onChange}
      clearable
    />
  );
} 