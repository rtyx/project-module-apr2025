import { IconUser } from '@tabler/icons-react';
import { rem, Autocomplete, CloseButton } from '@mantine/core';
import { useState, useEffect, useMemo } from 'react';
import { useArtists } from '@/app/lib/hooks/use-cached-data';

interface ArtistFilterProps {
  value: string;
  onChange: (value: string) => void;
}

export function ArtistFilter({ value, onChange }: ArtistFilterProps) {
  const icon = <IconUser style={{ width: rem(18), height: rem(18) }} stroke={1.5} />;
  
  // Local state for the input value to enable debouncing
  const [localValue, setLocalValue] = useState(value);
  const [searchQuery, setSearchQuery] = useState('');

  // Sync with external value changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Debounce the search query for API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      // Only search if we have at least 2 characters to avoid too many API calls
      if (localValue.length >= 2) {
        setSearchQuery(localValue);
      } else {
        setSearchQuery('');
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [localValue]);

  // Debounce the onChange callback
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localValue !== value) {
        onChange(localValue);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [localValue, value, onChange]);

  // Fetch artists with search
  const { data, isLoading } = useArtists(searchQuery);

  // Process artist data
  const artistOptions = useMemo((): string[] => {
    if (!data?.data || !Array.isArray(data.data)) {
      return []; // Always return an array
    }
    
    try {
      const artists = data.data;
      const processed = artists.map((artist: any) => {
        if (artist?.first && artist?.name) {
          return `${artist.first} ${artist.name}`.trim();
        }
        return (artist?.name || '').trim();
      }).filter(Boolean).filter((name: any): name is string => typeof name === 'string');
      
      return Array.from(new Set(processed));
    } catch (error) {
      console.warn('Error processing artist data:', error);
      return [];
    }
  }, [data]);

  const handleClear = () => {
    setLocalValue('');
    onChange('');
  };

  return (
    <Autocomplete
      leftSection={icon}
      leftSectionPointerEvents="none"
      rightSection={
        <CloseButton
          tabIndex={-1}
          aria-label="Kunstschaffende löschen"
          onClick={handleClear}
          style={{ display: localValue ? undefined : 'none' }}
        />
      }
      placeholder="Kunstschaffende"
      value={localValue}
      onChange={setLocalValue}
      limit={100}
      data={artistOptions}
      comboboxProps={{ withinPortal: false }}
    />
  );
} 