import { FilterChip } from '../shared';

interface SearchChipProps {
  searchTerm: string;
  resultCount: number;
  onClear: () => void;
}

export function SearchChip({
  searchTerm,
  resultCount,
  onClear,
}: SearchChipProps) {
  return (
    <FilterChip
      label={searchTerm}
      count={resultCount}
      onClear={onClear}
      variant="search"
    />
  );
}
