import { TextInput } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchInput({ value, onChange }: SearchInputProps) {
  return (
    <TextInput
      placeholder="Suchen..."
      leftSection={<IconSearch size={16} />}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
} 