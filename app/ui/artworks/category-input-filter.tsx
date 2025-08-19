import { IconPalette } from '@tabler/icons-react';
import { rem, TextInput } from '@mantine/core';

interface CategoryInputFilterProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export function CategoryInputFilter({
  value,
  onChange,
}: CategoryInputFilterProps) {
  const handleChange = (inputValue: string) => {
    const categories = inputValue
      .split(',')
      .map(cat => cat.trim())
      .filter(cat => cat.length > 0);
    onChange(categories);
  };

  const displayValue = value.join(', ');

  return (
    <TextInput
      leftSection={
        <IconPalette style={{ width: rem(18), height: rem(18) }} stroke={1.5} />
      }
      placeholder="Gattung (durch Kommas getrennt)"
      value={displayValue}
      onChange={event => handleChange(event.currentTarget.value)}
      description="Mehrere Gattungen können durch Kommas getrennt werden"
    />
  );
}
