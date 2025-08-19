'use client';
import { useState, useEffect } from 'react';
import { Modal, Button, Group, Stack, Title } from '@mantine/core';
import { IconFilter } from '@tabler/icons-react';
import { FilterButton } from '@/app/ui/button';
import { PersonFilter } from './person-filter';
import { YearRangeFilter } from './year-range-filter';
import { CategoryInputFilter } from './category-input-filter';
import { KeywordInputFilter } from './keyword-input-filter';
import { ArtisticMovementFilter } from './artistic-movement-filter';
import { useModalBackdrop } from '../shared/modal-backdrop';
import styles from './filters-modal.module.css';

interface FiltersModalProps {
  fromYear?: number | null;
  toYear?: number | null;
  onYearRangeChange?: (fromYear: number | null, toYear: number | null) => void;
  person?: number | null;
  onArtistChange?: (person: number | null) => void;
  categories?: string[];
  onCategoriesChange?: (categories: string[]) => void;
  keywords?: string[];
  onKeywordsChange?: (keywords: string[]) => void;
  artisticMovements?: string[];
  onArtisticMovementsChange?: (artisticMovements: string[]) => void;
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
}: FiltersModalProps) {
  const [opened, setOpened] = useState(false);
  const [localArtist, setLocalArtist] = useState(person || null);
  const [localFromYear, setLocalFromYear] = useState(fromYear);
  const [localToYear, setLocalToYear] = useState(toYear);
  const [localCategories, setLocalCategories] = useState(categories || []);
  const [localKeywords, setLocalKeywords] = useState(keywords || []);
  const [localArtisticMovements, setLocalArtisticMovements] = useState(
    artisticMovements || []
  );
  const backdropStyles = useModalBackdrop();

  useEffect(() => {
    setLocalArtist(person || null);
    setLocalFromYear(fromYear);
    setLocalToYear(toYear);
    setLocalCategories(categories || []);
    setLocalKeywords(keywords || []);
    setLocalArtisticMovements(artisticMovements || []);
  }, [person, fromYear, toYear, categories, keywords, artisticMovements]);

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

  const handleCategoriesChange = (value: string[]) => {
    setLocalCategories(value);
  };

  const handleKeywordsChange = (value: string[]) => {
    setLocalKeywords(value);
  };

  const handleArtisticMovementsChange = (value: string[]) => {
    setLocalArtisticMovements(value);
  };

  const handleApply = () => {
    if (onArtistChange) onArtistChange(localArtist);
    // We no longer need onArtistIdChange since person field now contains the ID
    if (onYearRangeChange)
      onYearRangeChange(localFromYear || null, localToYear || null);
    if (onCategoriesChange) onCategoriesChange(localCategories);
    if (onKeywordsChange) onKeywordsChange(localKeywords);
    if (onArtisticMovementsChange)
      onArtisticMovementsChange(localArtisticMovements);
    setOpened(false);
  };

  const handleCancel = () => {
    setLocalArtist(person || null);
    setLocalFromYear(fromYear);
    setLocalToYear(toYear);
    setLocalCategories(categories || []);
    setLocalKeywords(keywords || []);
    setLocalArtisticMovements(artisticMovements || []);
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
        styles={backdropStyles}
        classNames={{
          content: styles.modalContent,
          header: styles.modalHeader,
          body: styles.modalBody,
        }}
        title="Filter anpassen"
      >
        <Stack gap="lg">
          <div>
            <Title order={4} mb="xs">
              Personen
            </Title>
            <PersonFilter
              value={localArtist}
              onChange={handleArtistChange}
              onArtistSelect={handleArtistSelect}
            />
          </div>

          <div>
            <Title order={4} mb="xs">
              Jahresbereich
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
              Kategorien
            </Title>
            <CategoryInputFilter
              value={localCategories}
              onChange={handleCategoriesChange}
            />
          </div>

          <div>
            <Title order={4} mb="xs">
              Schlüsselwörter
            </Title>
            <KeywordInputFilter
              value={localKeywords}
              onChange={handleKeywordsChange}
            />
          </div>

          <div>
            <Title order={4} mb="xs">
              Kunstrichtungen
            </Title>
            <ArtisticMovementFilter
              value={localArtisticMovements}
              onChange={handleArtisticMovementsChange}
            />
          </div>

          <Group justify="flex-end" mt="xl">
            <Button variant="default" onClick={handleCancel}>
              Abbrechen
            </Button>
            <Button variant="filled" onClick={handleApply}>
              Filter anwenden
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
