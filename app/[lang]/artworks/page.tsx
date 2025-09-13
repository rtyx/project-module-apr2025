'use client';

import { Suspense } from 'react';

import { ArtworkInfiniteList } from '@/app/ui/artworks/artwork-infinite-list';
import { ViewSelector } from '@/app/ui/artworks/view-selector';
import {
  ArtworkMasonrySkeleton,
  ArtworkTableSkeleton,
} from '@/app/ui/skeletons';
import { Box, Button, Center, Group, Stack } from '@mantine/core';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { usePageTitle } from '@/app/lib/hooks/use-page-title';
import { ArtisticMovementsChip } from '@/app/ui/artworks/artistic-movements-chip';
import { CategoriesChip } from '@/app/ui/artworks/categories-chip';
import { FiltersModal } from '@/app/ui/artworks/filters-modal';
import { KeywordsChip } from '@/app/ui/artworks/keywords-chip';
import { PersonChip } from '@/app/ui/artworks/person-chip';
import { ProvenanceStatusesChip } from '@/app/ui/artworks/provenance-statuses-chip';
import { SearchChip } from '@/app/ui/artworks/search-chip';
import { useArtworksInfiniteSearch } from '@/app/ui/artworks/use-artworks-infinite-search';
import { YearChip } from '@/app/ui/artworks/year-chip';

export default function Page() {
  const { t } = useTranslations();
  usePageTitle(`${t('navigation.artworks', 'Sammlung')} - KUNSTHAUS Zürich`);

  const {
    loading,
    artworks,
    total,
    hasNextPage,
    isFetchingNextPage,
    pageSize: _pageSize,
    viewType,
    // Filter states
    search,
    fromYear,
    toYear,
    person,
    categories,
    keywords,
    artisticMovements,
    provenanceStatuses,

    // Actions
    setPageSize: _setPageSize,
    setViewType,
    handleFilterReset,
    fetchNextPage,
    // Filter actions
    setSearch,
    setFromYear,
    setToYear,
    setArtist,
    setCategories,
    setKeywords,
    setArtisticMovements,
    setProvenanceStatuses,
  } = useArtworksInfiniteSearch();

  const handleYearRangeChange = (
    fromYear: number | null,
    toYear: number | null
  ) => {
    setFromYear(fromYear);
    setToYear(toYear);
  };

  return (
    <Suspense fallback={<ArtworkMasonrySkeleton />}>
      <Box>
        {/* Sticky Header with Search Chip, Filters, and View Selector */}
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
                <YearChip
                  fromYear={fromYear}
                  toYear={toYear}
                  onClear={() => {
                    setFromYear(null);
                    setToYear(null);
                  }}
                />
                <PersonChip personId={person} onClear={() => setArtist(null)} />
                <CategoriesChip
                  categories={categories}
                  onClear={() => setCategories([])}
                />
                <KeywordsChip
                  keywords={keywords}
                  onClear={() => setKeywords([])}
                />
                <ArtisticMovementsChip
                  artisticMovements={artisticMovements}
                  onClear={() => setArtisticMovements([])}
                />
                <ProvenanceStatusesChip
                  provenanceStatuses={provenanceStatuses}
                  onClear={() => setProvenanceStatuses([])}
                />
              </Group>
            </Box>
            <Group>
              <FiltersModal
                fromYear={fromYear}
                toYear={toYear}
                onYearRangeChange={handleYearRangeChange}
                person={person}
                onArtistChange={setArtist}
                categories={categories}
                onCategoriesChange={setCategories}
                keywords={keywords}
                onKeywordsChange={setKeywords}
                artisticMovements={artisticMovements}
                onArtisticMovementsChange={setArtisticMovements}
                provenanceStatuses={provenanceStatuses}
                onProvenanceStatusesChange={setProvenanceStatuses}
              />
              <ViewSelector
                value={viewType}
                onChange={value => setViewType(value)}
              />
            </Group>
          </Group>
        </Box>

        {(!artworks || artworks.length === 0) && !loading && (
          <Center h={300}>
            <Stack>
              Keine Resultate gefunden
              <Button onClick={handleFilterReset}>Filter zurücksetzen</Button>
            </Stack>
          </Center>
        )}
        {(!artworks || artworks.length === 0) &&
          loading &&
          (viewType === 'table' ? (
            <ArtworkTableSkeleton></ArtworkTableSkeleton>
          ) : (
            <ArtworkMasonrySkeleton></ArtworkMasonrySkeleton>
          ))}
        {artworks && artworks.length > 0 && (
          <ArtworkInfiniteList
            artworks={artworks}
            viewType={viewType || 'grid'}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={fetchNextPage}
          />
        )}
      </Box>
    </Suspense>
  );
}
