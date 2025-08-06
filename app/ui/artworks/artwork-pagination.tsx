import {Group, Pagination, Tooltip} from '@mantine/core';
import {useCallback} from 'react';
import {usePathname, useSearchParams} from 'next/navigation';
import Link from 'next/link';

interface ArtworkPaginationProps {
  total: number;
  page: number;
  onPageChange: (page: number) => void;
}

export function ArtworkPagination({total, page, onPageChange}: ArtworkPaginationProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name: string, value: number) => {
      const params = new URLSearchParams(searchParams);
      params.set(name, String(value));
      return params.toString();
    },
    [searchParams],
  );

  const createHref = useCallback(
    (page: number) => {
      return `${pathname}?${createQueryString('page', page)}`;
    },
    [pathname, createQueryString],
  );

  return (
    <Pagination.Root
      total={total}
      onChange={onPageChange}
      value={page}
      getItemProps={(page) => ({
        component: Link,
        href: createHref(page),
      })}>
      <Group gap={7} mt="xl">
        {page !== 1 && <Tooltip label="Erste Seite">
            <Pagination.First component={Link} href={createHref(1)}/>
        </Tooltip>}
        {page - 1 !== 0 && <Tooltip label="Vorherige Seite">
            <Pagination.Previous component={Link} href={createHref(page - 1)}/>
        </Tooltip>}
        <Pagination.Items/>
        {page + 1 < total && <Tooltip label="Nächste Seite">
            <Pagination.Next component={Link} href={createHref(page + 1)}/>
        </Tooltip>}
        {page !== total && page !== 1 && <Tooltip label="Letzte Seite">
            <Pagination.Last component={Link} href={createHref(total)}/>
        </Tooltip>}
      </Group>
    </Pagination.Root>
  );
} 