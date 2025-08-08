import { Select, SelectProps } from '@mantine/core';

// Constants for page size options
const PAGE_SIZE_OPTIONS = ["12", "24", "48"];

const DEFAULT_PAGE_SIZE = 12;

interface PageSizeSelectorProps extends Omit<SelectProps, 'data' | 'value' | 'onChange'> {
  /** Current page size value */
  pageSize?: number;
  /** Callback function when page size changes */
  onChange: (size: number) => void;
  /** Custom page size options (optional) */
  options?: string[];
}

export function PageSizeSelector({ 
  pageSize = DEFAULT_PAGE_SIZE, 
  onChange, 
  options = PAGE_SIZE_OPTIONS,
  ...selectProps 
}: PageSizeSelectorProps) {
  const handleChange = (value: string | null) => {
    if (value) {
      onChange(Number(value));
    }
  };

  return (
    <Select
      data={options}
      value={String(pageSize)}
      onChange={handleChange}
      allowDeselect={false}
      w={80}
      {...selectProps}
    />
  );
} 