import { useEffect, useState } from 'react';
import { Autocomplete, CloseButton, rem } from '@mantine/core';
import { IconUser } from '@tabler/icons-react';

interface ArtistFilterProps {
  value: string;
  onChange: (value: string) => void;
}

interface Artist {
  id: number;
  first: string | null;
  name: string | null;
}

export function ArtistFilter({ value, onChange }: ArtistFilterProps) {
  const [artistNames, setArtistNames] = useState<string[]>([]);
  const icon = <IconUser style={{ width: rem(18), height: rem(18) }} stroke={1.5} />;

  useEffect(() => {
    async function fetchArtists() {
      try {
        const response = await fetch('/api/artists');
        if (!response.ok) {
          throw new Error('Failed to fetch artists');
        }
        const data = await response.json();
        const artists: Artist[] = data.data;
        const names = Array.from(new Set(artists.map(artist => `${artist.first} ${artist.name}`)));
        setArtistNames(names);
      } catch (error) {
        console.error('Error fetching artists:', error);
        setArtistNames([]);
      }
    }

    fetchArtists();
  }, []);

  return (
    <Autocomplete
      leftSection={icon}
      leftSectionPointerEvents="none"
      rightSection={
        <CloseButton
          tabIndex={-1}
          aria-label="Eingabe löschen"
          onClick={() => onChange('')}
          style={{ display: value ? undefined : 'none' }}
        />
      }
      placeholder="Kunstschaffende"
      value={value}
      onChange={onChange}
      limit={50}
      data={artistNames}
    />
  );
} 