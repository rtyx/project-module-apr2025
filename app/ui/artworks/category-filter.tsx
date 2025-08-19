import { IconPalette } from '@tabler/icons-react';
import { ReusableFilter } from './reusable-filter';

interface CategoryFilterProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  return (
    <ReusableFilter
      type="popover"
      value={value}
      onChange={onChange}
      placeholder="Gattung"
      tooltipLabel="Gattung"
      icon={<IconPalette />}
      apiEndpoint="/api/categories"
      dataExtractor={data =>
        data?.map((category: any) => category?.name).filter(Boolean) || []
      }
    />
  );
}
