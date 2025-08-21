import { IconTag } from '@tabler/icons-react';
import { FilterChip } from '../shared';

interface CategoriesChipProps {
  categories: string[];
  onClear: () => void;
}

export function CategoriesChip({ categories, onClear }: CategoriesChipProps) {
  // Don't render if no categories are selected
  if (!categories || categories.length === 0) {
    return null;
  }

  const icon = (
    <IconTag
      size={18}
      style={{ color: 'var(--mantine-color-gray-6)' }}
    />
  );

  const formatCategories = () => {
    if (categories.length === 1) {
      return categories[0];
    }
    if (categories.length === 2) {
      return `${categories[0]}, ${categories[1]}`;
    }
    return `${categories[0]}, ${categories[1]} +${categories.length - 2}`;
  };

  return (
    <FilterChip
      icon={icon}
      label={formatCategories()}
      onClear={onClear}
      variant="filter"
    />
  );
}
