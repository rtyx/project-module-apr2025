'use client';
import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { FilterButton } from '@/app/ui/button';
import { Button, Group, Modal, Stack, Title } from '@mantine/core';
import { useEffect, useState } from 'react';
import { useModalBackdrop } from '../shared/modal-backdrop';
import { ArtisticMovementFilter } from './artistic-movement-filter';
import styles from './filters-modal.module.css';
import { KeywordFilter } from './keyword-filter';
import { PersonFilter } from './person-filter';
import { ProvenanceStatusFilter } from './provenance-status-filter';
import { YearRangeFilter } from './year-range-filter';

interface FiltersModalProps {
  readonly fromYear?: number | null;
  readonly toYear?: number | null;
  readonly onYearRangeChange?: (fromYear: number | null, toYear: number | null) => void;
  readonly person?: number | null;
  readonly onArtistChange?: (person: number | null) => void;
  readonly categories?: string[];
  readonly onCategoriesChange?: (categories: string[]) => void;
  readonly keywords?: string[];
  readonly onKeywordsChange?: (keywords: string[]) => void;
  readonly artisticMovements?: string[];
  readonly onArtisticMovementsChange?: (artisticMovements: string[]) => void;
  readonly provenanceStatuses?: string[];
  readonly onProvenanceStatusesChange?: (provenanceStatuses: string[]) => void;
}

export function FiltersModal({
  fromYear,
  toYear,
  onYearRangeChange,
  person,
  onArtistChange,
  categories,
  onCategoriesChange,
  keywords,
  onKeywordsChange,
  artisticMovements,
  onArtisticMovementsChange,
  provenanceStatuses,
  onProvenanceStatusesChange,
}: FiltersModalProps) {
  const { t } = useTranslations();
  const [opened, setOpened] = useState(false);
  const [localArtist, setLocalArtist] = useState(person || null);
  const [localFromYear, setLocalFromYear] = useState(fromYear);
  const [localToYear, setLocalToYear] = useState(toYear);
  const [localCategories, setLocalCategories] = useState(categories || []);
  const [localKeywords, setLocalKeywords] = useState(keywords || []);
  const [localArtisticMovements, setLocalArtisticMovements] = useState(artisticMovements || []);
  const [localProvenanceStatuses, setLocalProvenanceStatuses] = useState(provenanceStatuses || []);
  const backdropStyles = useModalBackdrop();

  useEffect(() => {
    setLocalArtist(person || null);
    setLocalFromYear(fromYear);
    setLocalToYear(toYear);
    setLocalCategories(categories || []);
    setLocalKeywords(keywords || []);
    setLocalArtisticMovements(artisticMovements || []);
    setLocalProvenanceStatuses(provenanceStatuses || []);
  }, [person, fromYear, toYear, categories, keywords, artisticMovements, provenanceStatuses]);

  const handleYearRangeChange = (value: [Date | null, Date | null]) => {
    const [fromDate, toDate] = value;
    setLocalFromYear(fromDate ? fromDate.getFullYear() : null);
    setLocalToYear(toDate ? toDate.getFullYear() : null);
  };

  const handleArtistChange = (value: number) => {
    setLocalArtist(value);
  };

  const handleArtistSelect = (artistId: number | null) => {
    // Store the person ID in localArtist (this will be used for the URL)
    setLocalArtist(artistId);
  };

  const _handleCategoriesChange = (value: string[]) => {
    setLocalCategories(value);
  };

  const handleKeywordsChange = (value: string[]) => {
    setLocalKeywords(value);
  };

  const handleArtisticMovementsChange = (value: string[]) => {
    setLocalArtisticMovements(value);
  };

  const handleProvenanceStatusesChange = (value: string[]) => {
    setLocalProvenanceStatuses(value);
  };

  const handleApply = () => {
    if (onArtistChange) onArtistChange(localArtist);
    // We no longer need onArtistIdChange since person field now contains the ID
    if (onYearRangeChange) onYearRangeChange(localFromYear || null, localToYear || null);
    if (onCategoriesChange) onCategoriesChange(localCategories);
    if (onKeywordsChange) onKeywordsChange(localKeywords);
    if (onArtisticMovementsChange) onArtisticMovementsChange(localArtisticMovements);
    if (onProvenanceStatusesChange) onProvenanceStatusesChange(localProvenanceStatuses);
    setOpened(false);
  };

  const handleCancel = () => {
    setLocalArtist(person || null);
    setLocalFromYear(fromYear);
    setLocalToYear(toYear);
    setLocalCategories(categories || []);
    setLocalKeywords(keywords || []);
    setLocalArtisticMovements(artisticMovements || []);
    setLocalProvenanceStatuses(provenanceStatuses || []);
    setOpened(false);
  };

  return (
    <>
      <FilterButton onClick={() => setOpened(true)} />

      <Modal
        opened={opened}
        onClose={handleCancel}
        size="lg"
        centered
        withCloseButton={false}
        styles={backdropStyles}
        classNames={{
          content: styles.modalContent,
          header: styles.modalHeader,
          body: styles.modalBody,
        }}
      >
        <Stack gap="lg">
          <div>
            <Title order={4} mb="xs">
              {t('artworks.filters.modal.persons')}
            </Title>
            <PersonFilter
              value={localArtist}
              onChange={handleArtistChange}
              onArtistSelect={handleArtistSelect}
            />
          </div>

          <div>
            <Title order={4} mb="xs">
              {t('artworks.filters.modal.yearRange')}
            </Title>
            <YearRangeFilter
              value={[
                localFromYear ? new Date(localFromYear, 0, 1) : null,
                localToYear ? new Date(localToYear, 11, 31) : null,
              ]}
              onChange={handleYearRangeChange}
            />
          </div>

          <div>
            <Title order={4} mb="xs">
              {t('artworks.filters.modal.keywords')}
            </Title>
            <KeywordFilter value={localKeywords} onChange={handleKeywordsChange} />
          </div>

          <div>
            <Title order={4} mb="xs">
              {t('artworks.filters.modal.artisticMovements')}
            </Title>
            <ArtisticMovementFilter
              value={localArtisticMovements}
              onChange={handleArtisticMovementsChange}
            />
          </div>

          <div>
            <Title order={4} mb="xs">
              {t('artworks.filters.modal.provenanceStatus')}
            </Title>
            <ProvenanceStatusFilter
              value={localProvenanceStatuses}
              onChange={handleProvenanceStatusesChange}
            />
          </div>

          <Group justify="flex-end">
            <Button variant="default" onClick={handleCancel}>
              {t('artworks.filters.modal.cancel')}
            </Button>
            <Button variant="filled" onClick={handleApply}>
              {t('artworks.filters.modal.applyFilters')}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
