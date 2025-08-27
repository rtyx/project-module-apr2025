import { useKeywords } from '@/app/lib/hooks/use-cached-data';
import { MultiSelect } from '@mantine/core';
import { IconTag } from '@tabler/icons-react';

interface KeywordFilterProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export function KeywordFilter({ value, onChange }: KeywordFilterProps) {
  const { data: keywords, isLoading } = useKeywords();

  const options =
    keywords?.data?.map((keyword: any) => keyword?.name).filter(Boolean) || [];

  return (
    <MultiSelect
      leftSection={<IconTag />}
      leftSectionPointerEvents="none"
      clearable
      searchable
      hidePickedOptions
      placeholder="Schlagwörter auswählen"
      value={value}
      onChange={onChange}
      data={options}
      comboboxProps={{ withinPortal: false }}
    />
  );
}
