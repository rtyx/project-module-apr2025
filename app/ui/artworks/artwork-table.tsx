'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { Image, Table, Text } from '@mantine/core';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { ArtworkCardArtwork } from './artwork-card';
import styles from './artwork-table.module.css';

export function ArtworkTable({ artworks }: { artworks: ArtworkCardArtwork[] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { locale } = useTranslations();
  const currentUrl = encodeURIComponent(
    pathname + '?' + searchParams.toString()
  );

  function injectNewlineBeforeParenthesis(input: string | null): string {
    if (!input) {
      return '';
    }
    return input.replace(/ \(/g, '\n(');
  }

  const rows = artworks.map(artwork => (
    <Table.Tr key={artwork.id}>
      <Table.Td>
        <Link
          href={`/${locale}/artworks/${artwork.id}?backUrl=${currentUrl}`}
          className={styles.link}
        >
          <Image
            radius="md"
            src={
              artwork.imageUrl ||
              'https://placehold.co/600x400?text=Placeholder'
            }
            h={100}
            w={100}
            fallbackSrc="https://placehold.co/600x400?text=Placeholder"
            alt={artwork.title || 'Kein Titel'}
          />
        </Link>
      </Table.Td>
      <Table.Td>
        <Link
          href={`/${locale}/artworks/${artwork.id}?backUrl=${currentUrl}`}
          className={styles.link}
        >
          <Text lineClamp={2} title={artwork.title || 'Kein Titel'} fw={700}>
            {artwork.title || 'Kein Titel'}
          </Text>
        </Link>
      </Table.Td>
      <Table.Td>
        <Text
          lineClamp={2}
          className={styles.list}
          title={artwork.personsDisplay || ''}
        >
          {injectNewlineBeforeParenthesis(artwork.personsDisplay || '')}
        </Text>
      </Table.Td>
      <Table.Td>
        <Text lineClamp={2} title={artwork.date || ''}>
          {artwork.date || ''}
        </Text>
      </Table.Td>
      <Table.Td>
        <Text lineClamp={2} title={artwork.materialTechnique || ''}>
          {artwork.materialTechnique || ''}
        </Text>
      </Table.Td>
      <Table.Td ta="right">
        <Text title={artwork.objectNumber || ''}>
          {artwork.objectNumber || ''}
        </Text>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <Table>
      <Table.Thead>
        <Table.Tr>
          <Table.Th></Table.Th>
          <Table.Th>Titel</Table.Th>
          <Table.Th>Personen</Table.Th>
          <Table.Th>Datierung</Table.Th>
          <Table.Th>Medium</Table.Th>
          <Table.Th>Inventarnummer</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>{rows}</Table.Tbody>
    </Table>
  );
}
