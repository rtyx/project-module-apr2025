import { IconCalendar } from '@tabler/icons-react';
import { FilterChip } from '../shared';

interface YearChipProps {
  fromYear: number | null;
  toYear: number | null;
  onClear: () => void;
}

export function YearChip({ fromYear, toYear, onClear }: YearChipProps) {
  // Don't render if no year range is set
  if (fromYear === null && toYear === null) {
    return null;
  }

  const formatYearRange = () => {
    if (fromYear !== null && toYear !== null) {
      if (fromYear === toYear) {
        return `${fromYear}`;
      }
      return `${fromYear} - ${toYear}`;
    }
    if (fromYear !== null) {
      return `ab ${fromYear}`;
    }
    if (toYear !== null) {
      return `bis ${toYear}`;
    }
    return '';
  };

  const icon = (
    <IconCalendar
      size={18}
      style={{ color: 'var(--mantine-color-gray-6)' }}
    />
  );

  return (
    <FilterChip
      icon={icon}
      label={formatYearRange()}
      onClear={onClear}
      variant="filter"
    />
  );
}
