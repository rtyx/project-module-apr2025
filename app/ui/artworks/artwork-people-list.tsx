'use client';

import { Text } from '@mantine/core';
import Link from 'next/link';
import { useTranslations } from '@/app/i18n/hooks/use-translations';
import styles from './artwork-people-list.module.css';

interface PersonItem {
  perDate: string;
  linkLabel: string;
  referencedId: number;
  sort?: number | null;
}

interface ArtworkPeopleListProps {
  people: PersonItem[];
}

export function ArtworkPeopleList({ people }: ArtworkPeopleListProps) {
  const { locale } = useTranslations();

  if (!people || people.length === 0) {
    return null;
  }

  const renderPeople = () => {
    return people.map((person, index) => {
      const personId = person.referencedId;
      const personLabel = person.linkLabel || `Person ${index + 1}`;

      if (personId) {
        return (
          <span key={index}>
            {index > 0 && ', '}
            <Link
              href={`/${locale}/persons/${personId}`}
              style={{
                color: 'inherit',
                textDecoration: 'none',
              }}
              className={styles.personLink}
            >
              {personLabel}
            </Link>
            {person.perDate && (
              <Text
                span
                size="xs"
                c="dimmed"
                style={{ display: 'block', marginTop: '2px' }}
              >
                {person.perDate}
              </Text>
            )}
          </span>
        );
      }

      return (
        <span key={index}>
          {index > 0 && ', '}
          {personLabel}
          {person.perDate && (
            <Text
              span
              size="xs"
              c="dimmed"
              style={{ display: 'block', marginTop: '2px' }}
            >
              {person.perDate}
            </Text>
          )}
        </span>
      );
    });
  };

  return (
    <>
      <Text
        style={{ whiteSpace: 'break-spaces' }}
        c="gray.7"
        darkHidden
        fw={500}
      >
        {renderPeople()}
      </Text>
      <Text
        style={{ whiteSpace: 'break-spaces' }}
        c="gray.3"
        lightHidden
        fw={500}
      >
        {renderPeople()}
      </Text>
    </>
  );
}
