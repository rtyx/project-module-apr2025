import { IconUser } from '@tabler/icons-react';
import { rem } from '@mantine/core';
import { ReusableFilter } from './reusable-filter';

interface ArtistFilterProps {
  value: string;
  onChange: (value: string) => void;
}

export function ArtistFilter({ value, onChange }: ArtistFilterProps) {
  const icon = <IconUser style={{ width: rem(18), height: rem(18) }} stroke={1.5} />;

  return (
    <ReusableFilter
      type="autocomplete"
      value={value}
      onChange={onChange}
      placeholder="Kunstschaffende"
      icon={icon}
      apiEndpoint="/api/artists"
      dataExtractor={(data) => {
        const artists = data.data;
        return Array.from(new Set(artists.map((artist: any) => `${artist.first} ${artist.name}`)));
      }}
    />
  );
} 