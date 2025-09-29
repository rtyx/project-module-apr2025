'use client';

import { Suspense } from 'react';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { usePageTitle } from '@/app/lib/hooks/use-page-title';
import { SearchChip } from '@/app/ui/artworks/search-chip';
import { ViewSelector } from '@/app/ui/artworks/view-selector';
import { PersonsFiltersModal } from '@/app/ui/persons/persons-filters-modal';
import { PersonsInfiniteList } from '@/app/ui/persons/persons-infinite-list';
import { usePersonsInfiniteSearch } from '@/app/ui/persons/use-persons-infinite-search';
import { PersonsMasonrySkeleton, PersonsTableSkeleton } from '@/app/ui/skeletons';
import { Box, Button, Center, Group, Space, Stack, Title } from '@mantine/core';

export default function Page() {
  const { t } = useTranslations();
  usePageTitle(`${t('navigation.persons', 'Personen')} - KUNSTHAUS Zürich`);
  const {
    loading,
    persons,
    total,
    hasNextPage,
    isFetchingNextPage,
    viewType,
    // Filter states
    search,
    sort,

    // Actions
    setViewType,
    handleFilterReset,
    fetchNextPage,
    // Filter actions
    setSearch,
    setSort,
  } = usePersonsInfiniteSearch();

  return (
    <Suspense fallback={<PersonsMasonrySkeleton />}>
      <Box data-testid="persons-page">
        {/* Sticky Header with Search Chip and View Selector */}
        <Box
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 100,
            padding: '8px 8px',
          }}
        >
          <Group justify="space-between">
            <Box>
              <Group gap="xs">
                {search && (
                  <SearchChip
                    searchTerm={search}
                    resultCount={total}
                    onClear={() => setSearch('')}
                  />
                )}
              </Group>
            </Box>
            <Group>
              <PersonsFiltersModal sort={sort} onSortChange={setSort} />
              <ViewSelector value={viewType} onChange={value => setViewType(value)} />
            </Group>
          </Group>
        </Box>

        <Box>
          <Group justify="space-between" mb="xl">
            <Box>
              {!search ? null : (
                <Title>
                  {total} {t('persons.list.results')}
                </Title>
              )}
            </Box>
          </Group>
        </Box>
        <Space h={12} />
        {(!persons || persons.length === 0) && !loading && (
          <Center h={300}>
            <Stack>
              {t('persons.list.noResults')}
              <Button onClick={handleFilterReset}>{t('persons.list.resetFilters')}</Button>
            </Stack>
          </Center>
        )}
        {(!persons || persons.length === 0) &&
          loading &&
          (viewType === 'table' ? (
            <PersonsTableSkeleton></PersonsTableSkeleton>
          ) : (
            <PersonsMasonrySkeleton></PersonsMasonrySkeleton>
          ))}
        {persons && persons.length > 0 && (
          <PersonsInfiniteList
            persons={persons}
            viewType={viewType || 'table'}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={fetchNextPage}
          />
        )}
      </Box>
    </Suspense>
  );
}
