import { IconBrush } from '@tabler/icons-react';
import { ReusableFilter } from './reusable-filter';

interface ArtisticMovementFilterProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export function ArtisticMovementFilter({
  value,
  onChange,
}: ArtisticMovementFilterProps) {
  return (
    <ReusableFilter
      type="popover"
      value={value}
      onChange={onChange}
      placeholder="Kunstrichtung"
      tooltipLabel="Kunstrichtung"
      icon={<IconBrush />}
      apiEndpoint="/api/artistic-movements"
      dataExtractor={data =>
        data?.map((movement: any) => movement?.name).filter(Boolean) || []
      }
    />
  );
}
