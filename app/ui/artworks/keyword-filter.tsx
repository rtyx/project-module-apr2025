import { IconTag } from '@tabler/icons-react';
import { ReusableFilter } from './reusable-filter';

interface KeywordFilterProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export function KeywordFilter({ value, onChange }: KeywordFilterProps) {
  return (
    <ReusableFilter
      type="popover"
      value={value}
      onChange={onChange}
      placeholder="Schlagwörter auswählen"
      tooltipLabel="Schlagwörter"
      icon={<IconTag />}
      apiEndpoint="/api/keywords"
      dataExtractor={data =>
        data?.map((item: any) => item?.name).filter(Boolean) || []
      }
    />
  );
}
