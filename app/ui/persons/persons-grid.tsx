'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import type { Person } from '@/app/types/person';
import { Card, SimpleGrid, Stack, Text } from '@mantine/core';
import Link from 'next/link';

interface PersonsGridProps {
  persons: Person[];
}

export function PersonsGrid({ persons }: PersonsGridProps) {
  const { locale, t } = useTranslations();

  return (
    <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="md">
      {persons.map(person => (
        <Link
          key={person.id}
          href={`/${locale}/persons/${person.id}`}
          style={{ textDecoration: 'none', display: 'block' }}
        >
          <Card
            shadow="sm"
            padding="lg"
            radius="md"
            withBorder
            style={{ cursor: 'pointer' }}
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

              {person.artworksRef?.totalSizeLnu > 0 && (
                <Text size="sm" c="dimmed">
                  {person.artworksRef.totalSizeLnu}{' '}
                  {t('persons.table.works', 'Werke')}
                </Text>
              )}
            </Stack>
          </Card>
        </Link>
      ))}
    </SimpleGrid>
  );
}
