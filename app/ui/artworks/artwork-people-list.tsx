import type { mapPersonRefItem } from '@/app/lib/clean-models';
import { Text, useMantineColorScheme } from '@mantine/core';
import Link from 'next/link';

interface ArtworkPeopleListProps {
  people: ReturnType<typeof mapPersonRefItem>[];
}

export function ArtworkPeopleList({ people }: ArtworkPeopleListProps) {
  const { colorScheme } = useMantineColorScheme();

  if (!people || people.length === 0) {
    return null;
  }

  return (
    <Text
      style={{ whiteSpace: 'break-spaces' }}
      c={colorScheme === 'dark' ? 'gray.3' : 'gray.7'}
      fw={500}
    >
      {people.map((person, index) => {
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
                  transition: 'text-decoration 0.2s ease',
                }}
                onMouseEnter={e =>
                  (e.currentTarget.style.textDecoration = 'underline')
                }
                onMouseLeave={e =>
                  (e.currentTarget.style.textDecoration = 'none')
                }
              >
                {personLabel}
              </Link>
              {person.date && (
                <Text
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
                size="xs"
                c="dimmed"
                style={{ display: 'block', marginTop: '2px' }}
              >
                {person.date}
              </Text>
            )}
          </span>
        );
      })}
    </Text>
  );
}
