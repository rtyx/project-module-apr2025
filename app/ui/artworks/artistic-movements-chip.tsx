import { IconPalette } from '@tabler/icons-react';
import { FilterChip } from '../shared';

interface ArtisticMovementsChipProps {
  artisticMovements: string[];
  onClear: () => void;
}

export function ArtisticMovementsChip({ artisticMovements, onClear }: ArtisticMovementsChipProps) {
  // Don't render if no artistic movements are selected
  if (!artisticMovements || artisticMovements.length === 0) {
    return null;
  }

  const icon = (
    <IconPalette
      size={18}
      style={{ color: 'var(--mantine-color-gray-6)' }}
    />
  );

  const formatMovements = () => {
    if (artisticMovements.length === 1) {
      return artisticMovements[0];
    }
    if (artisticMovements.length === 2) {
      return `${artisticMovements[0]}, ${artisticMovements[1]}`;
    }
    return `${artisticMovements[0]}, ${artisticMovements[1]} +${artisticMovements.length - 2}`;
  };

  return (
    <FilterChip
      icon={icon}
      label={formatMovements()}
      onClear={onClear}
      variant="filter"
    />
  );
}
