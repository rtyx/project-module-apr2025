import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { useKeywords } from '@/app/lib/hooks/use-cached-data';
import { MultiSelect } from '@mantine/core';
import { IconTag } from '@tabler/icons-react';

interface KeywordFilterProps {
  readonly value: string[];
  readonly onChange: (value: string[]) => void;
}

export function KeywordFilter({ value, onChange }: Readonly<KeywordFilterProps>) {
  const { locale, t } = useTranslations();
  const { data: keywords, isLoading: _isLoading } = useKeywords(locale);

  const options = keywords?.data?.map((keyword: any) => keyword?.name).filter(Boolean) || [];

  return (
    <MultiSelect
      leftSection={<IconTag />}
      leftSectionPointerEvents="none"
      clearable
      searchable
      hidePickedOptions
      placeholder={t('artworks.filters.placeholders.keywords')}
      value={value}
      onChange={onChange}
      data={options}
      comboboxProps={{ withinPortal: false }}
    />
  );
}
