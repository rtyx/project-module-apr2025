'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import type { Person } from '@/app/types/person';
import { Stack, Table, Text } from '@mantine/core';
import Link from 'next/link';

interface PersonsTableProps {
  persons: Person[];
}

export function PersonsTable({ persons }: PersonsTableProps) {
  const { locale, t } = useTranslations();

  return (
    <Table>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Person</Table.Th>
          <Table.Th style={{ textAlign: 'right' }}>
            {t('persons.table.works', 'Werke')}
          </Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {persons.map(person => (
          <Table.Tr key={person.id}>
            <Table.Td style={{ cursor: 'pointer' }}>
              <Link
                href={`/${locale}/persons/${person.id}`}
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

                  {person.dates && (
                    <Text size="sm" c="dimmed">
                      {person.dates}
                    </Text>
                  )}
                </Stack>
              </Link>
            </Table.Td>
            <Table.Td style={{ textAlign: 'right', verticalAlign: 'middle' }}>
              <Text size="sm" c="dimmed">
                {person.artworksRef?.totalSizeLnu || 0}
              </Text>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}
