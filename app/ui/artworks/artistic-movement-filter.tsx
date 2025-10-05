import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { useMovements } from '@/app/lib/hooks/use-cached-data';
import { MultiSelect } from '@mantine/core';
import { IconBrush } from '@tabler/icons-react';

interface ArtisticMovementFilterProps {
  readonly value: string[];
  readonly onChange: (value: string[]) => void;
}

export function ArtisticMovementFilter({ value, onChange }: ArtisticMovementFilterProps) {
  const { locale, t } = useTranslations();
  const { data: movements, isLoading: _isLoading } = useMovements(locale);

  const options = movements?.data?.map((movement: any) => movement?.name).filter(Boolean) || [];

  return (
    <MultiSelect
      leftSection={<IconBrush />}
      leftSectionPointerEvents="none"
      clearable
      searchable
      hidePickedOptions
      placeholder={t('artworks.filters.placeholders.artisticMovements')}
      value={value}
      onChange={onChange}
      data={options}
      comboboxProps={{ withinPortal: false }}
    />
  );
}
