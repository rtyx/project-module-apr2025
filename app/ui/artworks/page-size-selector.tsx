import { Select } from '@mantine/core';

interface PageSizeSelectorProps {
  size: number;
  onChange: (size: number) => void;
}

export function PageSizeSelector({ size, onChange }: PageSizeSelectorProps) {
  return (
    <Select
      label="Einträge pro Seite"
      data={[
        { value: '10', label: '10' },
        { value: '20', label: '20' },
        { value: '50', label: '50' },
        { value: '100', label: '100' },
      ]}
      value={String(size)}
      onChange={(val) => onChange(Number(val))}
    />
  );
} 