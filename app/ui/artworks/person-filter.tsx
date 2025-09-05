import { usePersons } from '@/app/lib/hooks/use-cached-data';
import { Autocomplete, CloseButton, rem } from '@mantine/core';
import { IconUser } from '@tabler/icons-react';
import { useEffect, useMemo, useState } from 'react';

interface PersonFilterProps {
  value: number | null;
  onChange: (value: number) => void;
  onArtistSelect?: (artistId: number | null) => void;
}

export function PersonFilter({
  value,
  onChange,
  onArtistSelect,
}: PersonFilterProps) {
  const icon = (
    <IconUser style={{ width: rem(18), height: rem(18) }} stroke={1.5} />
  );

  // Local state for the input value to enable debouncing
  const [localValue, setLocalValue] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState(''); // Start with empty to show initial results
  const [error, setError] = useState<string | null>(null);

  // Sync with external value changes
  useEffect(() => {
    // If value is an person ID, find the corresponding display name
    if (value && !isNaN(Number(value))) {
      // We need to wait for artistOptions to be available
      // This will be handled in the artistOptions effect below
    } else {
      setLocalValue('');
    }
  }, [value]);

  // Debounce the search query for API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      // Show initial results when empty, or search when user types
      if (localValue.length >= 2) {
        setSearchQuery(localValue);
      } else if (localValue.length === 0) {
        // Show initial results when field is empty
        setSearchQuery('');
      } else {
        // Clear search when user has typed 1 character (not enough for search)
        setSearchQuery('');
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [localValue]);

  // Debounce the onChange callback
  useEffect(() => {
    const timer = setTimeout(() => {
      // Only call onChange if we're clearing the value
      if (localValue === '') {
        onChange(0); // Use 0 as sentinel value for clearing
      }
      // Don't call onChange for typing - only for selection or clearing
    }, 500);

    return () => clearTimeout(timer);
  }, [localValue, onChange]);

  // Fetch persons with search
  const { data, isLoading: _isLoading } = usePersons(searchQuery);

  // Process person data
  const artistOptions = useMemo((): {
    value: string;
    label: string;
    artistId: number;
  }[] => {
    if (!data?.data || !Array.isArray(data.data)) {
      return []; // Always return an array
    }

    try {
      const persons = data.data;
      const processed = persons
        .map((person: any) => {
          // The API now returns the display name directly in the 'name' field
          const displayName = person?.name || '';

          return {
            value: person.id.toString(), // Use person ID as value
            label: displayName, // Use display name as label
            artistId: person.id,
          };
        })
        .filter(
          (
            item: any
          ): item is { value: string; label: string; artistId: number } =>
            Boolean(item.value) && typeof item.artistId === 'number'
        );

      // Remove duplicates based on artistId
      const uniquePersons = new Map();
      processed.forEach((person: any) => {
        if (!uniquePersons.has(person.artistId)) {
          uniquePersons.set(person.artistId, person);
        }
      });

      return Array.from(uniquePersons.values());
    } catch (err) {
      setError('Error processing person data');
      return [];
    }
  }, [data]);

  // Update localValue when artistOptions change and we have an person ID value
  useEffect(() => {
    if (value && !isNaN(Number(value)) && artistOptions.length > 0) {
      const person = artistOptions.find(opt => opt.artistId === value);
      if (person) {
        setLocalValue(person.label);
      }
    }
  }, [value, artistOptions]);

  const handleClear = () => {
    setLocalValue('');
    onChange(0); // Use 0 as sentinel value for clearing
    if (onArtistSelect) {
      onArtistSelect(null);
    }
  };

  const handleArtistSelect = (selectedValue: string | null) => {
    if (selectedValue) {
      const selectedArtist = artistOptions.find(
        person => person.value === selectedValue
      );
      if (selectedArtist) {
        // Update the local value with the display name for user-friendly display
        const displayName = selectedArtist.label;
        setLocalValue(displayName);

        // Call onChange with the person ID (the actual value) - this should be used for the URL
        onChange(selectedArtist.artistId);

        // If onArtistSelect is provided, call it with the person ID and display name
        if (onArtistSelect) {
          onArtistSelect(selectedArtist.artistId);
        }
      }
    }
  };

  const handleInputChange = (inputValue: string) => {
    setLocalValue(inputValue);

    // If user is typing and it doesn't match the current selection, clear it
    const currentArtist = artistOptions.find(opt => opt.artistId === value);
    if (currentArtist && inputValue !== currentArtist.label) {
      // User is typing something different, clear the selection
      onChange(0); // Use 0 as sentinel value for clearing
      if (onArtistSelect) {
        onArtistSelect(null);
      }
    }
  };

  return (
    <Autocomplete
      leftSection={icon}
      leftSectionPointerEvents="none"
      rightSection={
        <CloseButton
          tabIndex={-1}
          aria-label="Personen löschen"
          onClick={handleClear}
          style={{ display: localValue ? undefined : 'none' }}
        />
      }
      placeholder="Personen"
      value={localValue}
      onChange={handleInputChange}
      onOptionSubmit={handleArtistSelect}
      limit={100}
      data={artistOptions}
      comboboxProps={{ withinPortal: false }}
    />
  );
}
