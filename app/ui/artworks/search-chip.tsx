import { FilterChip } from '../shared';

interface SearchChipProps {
  readonly searchTerm: string;
  readonly resultCount: number;
  readonly onClear: () => void;
}

export function SearchChip({ searchTerm, resultCount, onClear }: SearchChipProps) {
  return <FilterChip label={searchTerm} count={resultCount} onClear={onClear} variant="search" />;
}
