import { Stack, Text } from '@mantine/core';
import { ReactNode, isValidElement } from 'react';
import { isArray } from 'is-what';
import Link from 'next/link';
import { ArtworkDetailAttributeValue } from '@/app/ui/artworks/artwork-detail-attribute-value';

// Helper function to extract display name from object values
function getDisplayNameFromObject(obj: any): string {
  if (!obj || typeof obj !== 'object') return '';
  
  // Try to get the most appropriate display name
  if (obj.nameEn) return obj.nameEn;
  if (obj.nameDe) return obj.nameDe;
  if (obj.nameEnPl) return obj.nameEnPl;
  if (obj.nameDePl) return obj.nameDePl;
  if (obj.title) return obj.title;
  if (obj.label) return obj.label;
  
  // Fallback to string representation
  return String(obj);
}

export function ArtworkDetailAttribute({ label, value, queryParam, persons }: {
  label: string,
  value: string | null | string[] | ReactNode,
  queryParam?: string,
  persons?: number[]
}) {
  if (!value || (typeof value === 'string' && value.length === 0) || (Array.isArray(value) && value.length === 0)) {
    return <></>;
  }

  // Special handling for person names - make them clickable links
  const renderPersonNames = (displayText: string, personIds: number[]) => {
    if (!personIds || personIds.length === 0) {
      return <Text>{displayText}</Text>;
    }

    // Split the display text by common separators and create clickable links
    const parts = displayText.split(/[,;]/).map(part => part.trim()).filter(part => part);
    
    return (
      <Text>
        {parts.map((part, index) => {
          // Find the corresponding person ID (this is a simplified approach)
          // In a real implementation, you might want to map names to IDs more precisely
          const personId = personIds[index] || personIds[0];
          
          if (personId) {
            return (
              <span key={index}>
                {index > 0 && ', '}
                <Link href={`/artists/${personId}`} style={{ color: 'inherit', textDecoration: 'underline' }}>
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
    );
  };

  return <Stack mb={12} align="flex-start" gap={0}>
    <Text size="sm" c="gray.6" fw={500}>
      {label}
    </Text>
    {typeof value === 'string' && persons && (label.toLowerCase().includes('künstler') || label.toLowerCase().includes('artist')) ? (
      renderPersonNames(value, persons)
    ) : typeof value === 'string' ? (
      <ArtworkDetailAttributeValue value={value} queryParam={queryParam}></ArtworkDetailAttributeValue>
    ) : isArray(value) ? (
      value.map((v, index) =>
        <ArtworkDetailAttributeValue key={index} value={v as string} queryParam={queryParam}></ArtworkDetailAttributeValue>
      )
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
  </Stack>;
} 