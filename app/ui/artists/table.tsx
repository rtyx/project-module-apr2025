import { Table, Text, Stack } from '@mantine/core';
import Link from 'next/link';
import type { Artist } from '@/app/lib/types';

interface ArtistsTableProps {
  artists: Artist[];
}

export function ArtistsTable({ artists }: ArtistsTableProps) {
  return (
    <Table>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Artist</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {artists.map((artist) => (
          <Link 
            key={artist.id} 
            href={`/artists/${artist.id}`}
            style={{ textDecoration: 'none', display: 'contents', color: 'inherit' }}
          >
            <Table.Tr style={{ cursor: 'pointer' }}>
              <Table.Td>
                <Stack gap={4}>
                  <Text fw={600} size="md">
                    {artist.first && `${artist.first} `}{artist.name}
                  </Text>
                  {artist.lifeDataCombined && (
                    <Text size="sm" c="dimmed">
                      {artist.lifeDataCombined}
                    </Text>
                  )}
                </Stack>
              </Table.Td>
            </Table.Tr>
          </Link>
        ))}
      </Table.Tbody>
    </Table>
  );
} 