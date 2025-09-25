'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { ArtworkDetailAttributeValue } from '@/app/ui/artworks/artwork-detail-attribute-value';
import { Box, Text } from '@mantine/core';
import { isArray } from 'is-what';
import Link from 'next/link';
import { isValidElement, ReactNode } from 'react';

// Helper function to extract display name from object values
function getDisplayNameFromObject(obj: any): string {
  if (!obj || typeof obj !== 'object') return '';

  // Try to get the most appropriate display name
  if (obj.name) return obj.name;
  if (obj.namePl) return obj.namePl;
  return 'Unbekannt';
}

export function ArtworkDetailAttribute({
  label,
  value,
  queryParam,
  persons,
}: {
  readonly label?: string;
  readonly value: string | null | string[] | ReactNode | any; // Allow any type to handle Category, Systematic, etc.
  readonly queryParam?: string;
  readonly persons?: number[];
}) {
  const { locale } = useTranslations();

  if (
    !value ||
    (typeof value === 'string' && value.length === 0) ||
    (Array.isArray(value) && value.length === 0)
  ) {
    return <></>;
  }

  // Special handling for person names - make them clickable links
  const renderPersonNames = (displayText: string, personIds: number[]) => {
    if (!personIds || personIds.length === 0) {
      return (
        <>
          <Text size="sm" c="gray.7" darkHidden>
            {displayText}
          </Text>
          <Text size="sm" c="gray.3" lightHidden>
            {displayText}
          </Text>
        </>
      );
    }

    // Split the display text by common separators and create clickable links
    const parts = displayText
      .split(/[,;]/)
      .map(part => part.trim())
      .filter(part => part);

    return (
      <>
        <Text size="sm" c="gray.7" darkHidden>
          {parts.map((part, index) => {
            // Find the corresponding person ID (this is a simplified approach)
            // In a real implementation, you might want to map names to IDs more precisely
            const personId = personIds[index] || personIds[0];

            if (personId) {
              return (
                <span key={index}>
                  {index > 0 && ', '}
                  <Link
                    href={`/${locale}/persons/${personId}`}
                    style={{ color: 'inherit', textDecoration: 'underline' }}
                  >
                    {part}
                  </Link>
                </span>
              );
            }

            return (
              <span key={index}>
                {index > 0 && ', '}
                {part}
              </span>
            );
          })}
        </Text>
        <Text size="sm" c="gray.3" lightHidden>
          {parts.map((part, index) => {
            // Find the corresponding person ID (this is a simplified approach)
            // In a real implementation, you might want to map names to IDs more precisely
            const personId = personIds[index] || personIds[0];

            if (personId) {
              return (
                <span key={index}>
                  {index > 0 && ', '}
                  <Link
                    href={`/${locale}/persons/${personId}`}
                    style={{ color: 'inherit', textDecoration: 'underline' }}
                  >
                    {part}
                  </Link>
                </span>
              );
            }

            return (
              <span key={index}>
                {index > 0 && ', '}
                {part}
              </span>
            );
          })}
        </Text>
      </>
    );
  };

  return (
    <Box mb={8}>
      {label && (
        <Text size="xs" c="gray.5" fw={400}>
          {label}
        </Text>
      )}
      {typeof value === 'string' &&
      persons &&
      label &&
      (label.toLowerCase().includes('künstler') || label.toLowerCase().includes('person')) ? (
        renderPersonNames(value, persons)
      ) : typeof value === 'string' ? (
        <ArtworkDetailAttributeValue
          value={value}
          queryParam={queryParam}
        ></ArtworkDetailAttributeValue>
      ) : isArray(value) ? (
        value.map((v, index) => (
          <ArtworkDetailAttributeValue
            key={index}
            value={v as string}
            queryParam={queryParam}
          ></ArtworkDetailAttributeValue>
        ))
      ) : typeof value === 'object' && value !== null ? (
        // Handle object values (like category, systematic, etc.)
        <ArtworkDetailAttributeValue
          value={getDisplayNameFromObject(value)}
          queryParam={queryParam}
        />
      ) : isValidElement(value) ? (
        // Handle React components (like color palette)
        <div>{value}</div>
      ) : (
        <div>{String(value)}</div>
      )}
    </Box>
  );
}
