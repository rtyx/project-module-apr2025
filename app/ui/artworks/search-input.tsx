import { TextInput, CloseButton } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { useState, useEffect } from 'react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  isExploratoryMode?: boolean;
}

export function SearchInput({ value, onChange, isExploratoryMode = false }: SearchInputProps) {
  const [localValue, setLocalValue] = useState(value);

  // Update local value when external value changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Debounce the onChange call
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localValue !== value) {
        onChange(localValue);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [localValue, value, onChange]);

  const handleClear = () => {
    setLocalValue('');
    onChange('');
  };

  return (
    <TextInput
      placeholder={isExploratoryMode ? "Suchen... (oder lass dich überraschen!)" : "Suchen..."}
      leftSection={<IconSearch size={16} />}
      rightSection={
        <CloseButton
          tabIndex={-1}
          aria-label="Suche löschen"
          onClick={handleClear}
          style={{ display: localValue ? undefined : 'none' }}
        />
      }
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
    />
  );
} 