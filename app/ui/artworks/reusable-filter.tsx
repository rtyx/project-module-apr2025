import { useEffect, useState, ReactNode } from 'react';
import { ActionIcon, MultiSelect, Popover, Tooltip, Autocomplete, CloseButton, rem } from '@mantine/core';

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
  const [options, setOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const response = await fetch(props.apiEndpoint);
        if (!response.ok) {
          throw new Error(`Failed to fetch data from ${props.apiEndpoint}`);
        }
        const data = await response.json();
        
        let extractedData: string[];
        if (props.dataExtractor) {
          extractedData = props.dataExtractor(data);
        } else {
          // Default data extraction based on common patterns
          if (Array.isArray(data)) {
            extractedData = data.map((item: any) => item.name || item);
          } else if (data.data && Array.isArray(data.data)) {
            // Handle nested data structure like in artists
            extractedData = data.data.map((item: any) => {
              if (item.first && item.name) {
                return `${item.first} ${item.name}`;
              }
              return item.name || item;
            });
          } else if (data.keywords) {
            extractedData = data.keywords;
          } else {
            extractedData = [];
          }
        }
        
        setOptions(extractedData);
      } catch (error) {
        console.error(`Error fetching data from ${props.apiEndpoint}:`, error);
        setOptions([]);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [props.apiEndpoint, props.dataExtractor]);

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