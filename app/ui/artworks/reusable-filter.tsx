import { useTranslations } from '@/app/i18n/hooks/use-translations';
import {
  useCategories,
  useKeywords,
  useMovements,
  usePersons,
} from '@/app/lib/hooks/use-cached-data';
import {
  ActionIcon,
  Autocomplete,
  CloseButton,
  MultiSelect,
  Popover,
  Tooltip,
} from '@mantine/core';
import { ReactNode } from 'react';

interface BaseFilterProps {
  placeholder: string;
  tooltipLabel?: string;
  icon: ReactNode;
  apiEndpoint: string;
  dataExtractor?: (data: any) => string[];
  limit?: number;
}

interface PopoverFilterProps extends BaseFilterProps {
  type: 'popover';
  value: string[];
  onChange: (value: string[]) => void;
}

interface AutocompleteFilterProps extends BaseFilterProps {
  type: 'autocomplete';
  value: string;
  onChange: (value: string) => void;
}

type ReusableFilterProps = PopoverFilterProps | AutocompleteFilterProps;

export function ReusableFilter(props: ReusableFilterProps) {
  const { locale } = useTranslations();

  // Call all hooks unconditionally to comply with React hooks rules
  const categoriesResult = useCategories(locale);
  const keywordsResult = useKeywords(locale);
  const movementsResult = useMovements(locale);
  const personsResult = usePersons('', 1, locale);

  // Determine which data to use based on API endpoint
  let queryResult;
  let options: string[] = [];
  let loading = false;

  if (props.apiEndpoint.includes('/api/categories')) {
    queryResult = categoriesResult;
    if (props.dataExtractor && queryResult.data) {
      options = props.dataExtractor(queryResult.data) || [];
    } else {
      options = Array.isArray(queryResult.data)
        ? queryResult.data.map((item: any) => item?.name).filter(Boolean)
        : [];
    }
    loading = queryResult.isLoading;
  } else if (props.apiEndpoint.includes('/api/keywords')) {
    queryResult = keywordsResult;
    if (props.dataExtractor && queryResult.data) {
      options = props.dataExtractor(queryResult.data) || [];
    } else {
      options = Array.isArray(queryResult.data)
        ? queryResult.data.map((item: any) => item?.name).filter(Boolean)
        : [];
    }
    loading = queryResult.isLoading;
  } else if (props.apiEndpoint.includes('/api/movements')) {
    queryResult = movementsResult;
    if (props.dataExtractor && queryResult.data) {
      options = props.dataExtractor(queryResult.data) || [];
    } else {
      options = Array.isArray(queryResult.data)
        ? queryResult.data.map((item: any) => item?.name).filter(Boolean)
        : [];
    }
    loading = queryResult.isLoading;
  } else if (props.apiEndpoint.includes('/api/persons')) {
    queryResult = personsResult;

    // Use dataExtractor if provided, otherwise use default mapping
    if (props.dataExtractor && queryResult.data) {
      options = props.dataExtractor(queryResult.data) || [];
    } else {
      options =
        queryResult.data?.data
          ?.map((item: any) => {
            let displayName = '';
            if (item?.first && item?.name) {
              displayName = `${item.first} ${item.name}`.trim();
            } else {
              displayName = (item?.name || item || '').trim();
            }

            // Add birth date in parentheses to differentiate persons with the same name
            if (item?.birthDate) {
              displayName += ` (${item.birthDate})`;
            }

            // For persons, we need to return an object with value (ID) and label (display name)
            // This is handled by the dataExtractor prop when needed
            return displayName;
          })
          .filter(Boolean) || [];
    }
    loading = queryResult.isLoading;
  } else {
    // Fallback for other endpoints - use the original fetch logic
    // This could be enhanced with a generic hook if needed
    options = [];
    loading = false;
  }

  // Ensure options is always an array
  if (!Array.isArray(options)) {
    options = [];
  }

  // Prevent rendering with undefined data during initial load
  if (loading && options.length === 0) {
    options = [];
  }

  if (props.type === 'popover') {
    const isActive = Array.isArray(props.value) && props.value.length > 0;

    return (
      <Popover width={300} position="bottom" withArrow shadow="md">
        <Popover.Target>
          <Tooltip label={props.tooltipLabel || props.placeholder}>
            <ActionIcon
              variant={isActive ? 'filled' : 'default'}
              size="lg"
              aria-label={props.placeholder}
            >
              {props.icon}
            </ActionIcon>
          </Tooltip>
        </Popover.Target>
        <Popover.Dropdown>
          <MultiSelect
            clearable
            searchable
            hidePickedOptions
            placeholder={props.placeholder}
            onChange={props.onChange}
            value={props.value}
            limit={props.limit || 50}
            data={options || []}
            comboboxProps={{ withinPortal: false }}
          />
        </Popover.Dropdown>
      </Popover>
    );
  }

  // Autocomplete type
  return (
    <Autocomplete
      leftSection={props.icon}
      leftSectionPointerEvents="none"
      rightSection={
        <CloseButton
          tabIndex={-1}
          aria-label="Eingabe löschen"
          onClick={() => props.onChange('')}
          style={{ display: props.value ? undefined : 'none' }}
        />
      }
      placeholder={props.placeholder}
      value={props.value}
      onChange={props.onChange}
      limit={props.limit || 100}
      data={options || []}
      comboboxProps={{ withinPortal: false }}
    />
  );
}
