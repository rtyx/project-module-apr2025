import { Stack, Table, Text } from '@mantine/core';
import Link from 'next/link';
import type { Person } from '@/app/lib/types';

interface PersonsTableProps {
  persons: Person[];
}

export function PersonsTable({ persons }: PersonsTableProps) {
  return (
    <Table>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Person</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {persons.map(person => (
          <Table.Tr key={person.id} style={{ cursor: 'pointer' }}>
            <Table.Td>
              <Link
                href={`/persons/${person.id}`}
                style={{
                  textDecoration: 'none',
                  color: 'inherit',
                  display: 'block',
                }}
              >
                <Stack gap="xs">
                  <Text size="lg" fw={600} lineClamp={2}>
                    {person.name}
                  </Text>

                  {person.date && (
                    <Text size="sm" c="dimmed">
                      {person.date}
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
