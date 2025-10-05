import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { useProvenanceStatuses } from '@/app/lib/hooks/use-cached-data';
import { MultiSelect } from '@mantine/core';
import { IconShield } from '@tabler/icons-react';

interface ProvenanceStatusFilterProps {
  readonly value: string[];
  readonly onChange: (value: string[]) => void;
}

export function ProvenanceStatusFilter({ value, onChange }: ProvenanceStatusFilterProps) {
  const { locale, t } = useTranslations();
  const { data: provenanceStatuses, isLoading: _isLoading } = useProvenanceStatuses(locale);

  const options =
    provenanceStatuses?.data?.map((status: any) => status?.name).filter(Boolean) || [];

  return (
    <MultiSelect
      leftSection={<IconShield />}
      leftSectionPointerEvents="none"
      clearable
      searchable
      hidePickedOptions
      placeholder={t('artworks.filters.placeholders.provenanceStatus')}
      value={value}
      onChange={onChange}
      data={options}
      comboboxProps={{ withinPortal: false }}
    />
  );
}
