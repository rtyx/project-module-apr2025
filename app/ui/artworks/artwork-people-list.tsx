import type { mapPersonRefItem } from '@/app/lib/clean-models';
import { Text } from '@mantine/core';
import Link from 'next/link';
import styles from './artwork-people-list.module.css';

interface ArtworkPeopleListProps {
  people: ReturnType<typeof mapPersonRefItem>[];
}

export function ArtworkPeopleList({ people }: ArtworkPeopleListProps) {
  if (!people || people.length === 0) {
    return null;
  }

  const renderPeople = () => {
    return people.map((person, index) => {
      const personId = person.referencedId;
      const personLabel = person.label || `Person ${index + 1}`;

      if (personId) {
        return (
          <span key={index}>
            {index > 0 && ', '}
                            <Link
                  href={`/persons/${personId}`}
                  style={{
                    color: 'inherit',
                    textDecoration: 'none',
                  }}
                  className={styles.personLink}
                >
                  {personLabel}
                </Link>
            {person.date && (
              <Text
                span
                size="xs"
                c="dimmed"
                style={{ display: 'block', marginTop: '2px' }}
              >
                {person.date}
              </Text>
            )}
          </span>
        );
      }

      return (
        <span key={index}>
          {index > 0 && ', '}
          {personLabel}
          {person.date && (
            <Text
              span
              size="xs"
              c="dimmed"
              style={{ display: 'block', marginTop: '2px' }}
            >
              {person.date}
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
