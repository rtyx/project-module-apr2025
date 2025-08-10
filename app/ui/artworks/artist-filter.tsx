import { IconUser } from '@tabler/icons-react';
import { rem, Autocomplete, CloseButton } from '@mantine/core';
import { useState, useEffect, useMemo } from 'react';
import { useArtists } from '@/app/lib/hooks/use-cached-data';

interface ArtistFilterProps {
  value: number | null;
  onChange: (value: number) => void;
  onArtistSelect?: (artistId: number | null) => void;
}

export function ArtistFilter({ value, onChange, onArtistSelect }: ArtistFilterProps) {
  const icon = <IconUser style={{ width: rem(18), height: rem(18) }} stroke={1.5} />;
  
  // Local state for the input value to enable debouncing
  const [localValue, setLocalValue] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  // Sync with external value changes
  useEffect(() => {
    // If value is an artist ID, find the corresponding display name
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
      // Only call onChange if we're clearing the value
      if (localValue === '') {
        onChange(0); // Use 0 as sentinel value for clearing
      }
      // Don't call onChange for typing - only for selection or clearing
    }, 500);

    return () => clearTimeout(timer);
  }, [localValue, onChange]);

  // Fetch artists with search
  const { data, isLoading } = useArtists(searchQuery);

  // Process artist data
  const artistOptions = useMemo((): { value: string; label: string; artistId: number }[] => {
    if (!data?.data || !Array.isArray(data.data)) {
      return []; // Always return an array
    }
    
    try {
      const artists = data.data;
      const processed = artists.map((artist: any) => {
        let displayName = '';
        
        if (artist?.first && artist?.name) {
          displayName = `${artist.first} ${artist.name}`.trim();
        } else {
          displayName = (artist?.name || '').trim();
        }
        
        // Add birth date in parentheses to differentiate artists with the same name
        if (artist?.birthDate) {
          displayName += ` (${artist.birthDate})`;
        }
        
        return {
          value: artist.id.toString(), // Use artist ID as value
          label: displayName, // Use display name as label
          artistId: artist.id
        };
      }).filter((item: any): item is { value: string; label: string; artistId: number } => 
        Boolean(item.value) && typeof item.artistId === 'number'
      );
      
      // Remove duplicates based on artistId
      const uniqueArtists = new Map();
      processed.forEach((artist: any) => {
        if (!uniqueArtists.has(artist.artistId)) {
          uniqueArtists.set(artist.artistId, artist);
        }
      });
      
      return Array.from(uniqueArtists.values());
    } catch (error) {
      console.warn('Error processing artist data:', error);
      return [];
    }
  }, [data]);

  // Update localValue when artistOptions change and we have an artist ID value
  useEffect(() => {
    if (value && !isNaN(Number(value)) && artistOptions.length > 0) {
      const artist = artistOptions.find(opt => opt.artistId === value);
      if (artist) {
        setLocalValue(artist.label);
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
      const selectedArtist = artistOptions.find(artist => artist.value === selectedValue);
      if (selectedArtist) {
        // Update the local value with the display name for user-friendly display
        const displayName = selectedArtist.label;
        setLocalValue(displayName);
        
        // Call onChange with the artist ID (the actual value) - this should be used for the URL
        onChange(selectedArtist.artistId);
        
        // If onArtistSelect is provided, call it with the artist ID and display name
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
          aria-label="Kunstschaffende löschen"
          onClick={handleClear}
          style={{ display: localValue ? undefined : 'none' }}
        />
      }
      placeholder="Kunstschaffende"
      value={localValue}
      onChange={handleInputChange}
      onOptionSubmit={handleArtistSelect}
      limit={100}
      data={artistOptions}
      comboboxProps={{ withinPortal: false }}
    />
  );
} 