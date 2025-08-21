import { IconSearch } from '@tabler/icons-react';
import { FilterChip } from '../shared';

interface KeywordsChipProps {
  keywords: string[];
  onClear: () => void;
}

export function KeywordsChip({ keywords, onClear }: KeywordsChipProps) {
  // Don't render if no keywords are selected
  if (!keywords || keywords.length === 0) {
    return null;
  }

  const icon = (
    <IconSearch
      size={18}
      style={{ color: 'var(--mantine-color-gray-6)' }}
    />
  );

  const formatKeywords = () => {
    if (keywords.length === 1) {
      return keywords[0];
    }
    if (keywords.length === 2) {
      return `${keywords[0]}, ${keywords[1]}`;
    }
    return `${keywords[0]}, ${keywords[1]} +${keywords.length - 2}`;
  };

  return (
    <FilterChip
      icon={icon}
      label={formatKeywords()}
      onClear={onClear}
      variant="filter"
    />
  );
}
