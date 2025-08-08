import { ReactNode } from 'react';
import { ActionIcon, MultiSelect, Popover, Tooltip, Autocomplete, CloseButton, rem } from '@mantine/core';
import { useCategories, useKeywords, useMovements, useArtists } from '@/app/lib/hooks/use-cached-data';

interface BaseFilterProps {
  value: string | string[];
  onChange: (value: string | string[]) => void;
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
  // Use React Query hooks for caching based on the API endpoint
  let queryResult;
  let options: string[] = [];
  let loading = false;

  if (props.apiEndpoint.includes('/api/categories')) {
    queryResult = useCategories();
    options = queryResult.data?.map((item: any) => item.name) || [];
    loading = queryResult.isLoading;
  } else if (props.apiEndpoint.includes('/api/keywords')) {
    queryResult = useKeywords();
    options = queryResult.data?.map((item: any) => item.name) || [];
    loading = queryResult.isLoading;
  } else if (props.apiEndpoint.includes('/api/movements')) {
    queryResult = useMovements();
    options = queryResult.data?.map((item: any) => item.name) || [];
    loading = queryResult.isLoading;
  } else if (props.apiEndpoint.includes('/api/artists')) {
    queryResult = useArtists();
    options = queryResult.data?.data?.map((item: any) => {
      if (item.first && item.name) {
        return `${item.first} ${item.name}`;
      }
      return item.name || item;
    }) || [];
    loading = queryResult.isLoading;
  } else {
    // Fallback for other endpoints - use the original fetch logic
    // This could be enhanced with a generic hook if needed
    options = [];
    loading = false;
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
              loading={loading}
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
            data={options}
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
      limit={props.limit || 50}
      data={options}
    />
  );
} 