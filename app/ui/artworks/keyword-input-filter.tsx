import { IconTag } from '@tabler/icons-react';
import { rem, TextInput } from '@mantine/core';

interface KeywordInputFilterProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export function KeywordInputFilter({
  value,
  onChange,
}: KeywordInputFilterProps) {
  const handleChange = (inputValue: string) => {
    const keywords = inputValue
      .split(',')
      .map(keyword => keyword.trim())
      .filter(keyword => keyword.length > 0);
    onChange(keywords);
  };

  const displayValue = value.join(', ');

  return (
    <TextInput
      leftSection={
        <IconTag style={{ width: rem(18), height: rem(18) }} stroke={1.5} />
      }
      placeholder="Schlagwörter (durch Kommas getrennt)"
      value={displayValue}
      onChange={event => handleChange(event.currentTarget.value)}
      description="Mehrere Schlagwörter können durch Kommas getrennt werden"
    />
  );
}
