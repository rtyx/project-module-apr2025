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
          <Table.Tr key={artist.id} style={{ cursor: 'pointer' }}>
            <Table.Td>
              <Link 
                href={`/artists/${artist.id}`}
                style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
              >
                <Stack gap={4}>
                  <Text fw={600} size="md">
                    {artist.nameEn || artist.nameDe}
                  </Text>
                  {artist.dateEn && (
                    <Text size="sm" c="dimmed">
                      {artist.dateEn}
                    </Text>
                  )}
                </Stack>
              </Link>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
} 