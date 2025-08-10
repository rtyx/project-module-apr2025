'use client';
import { useState, useEffect } from 'react';
import { Modal, Button, Group, Stack, Title } from '@mantine/core';
import { IconFilter } from '@tabler/icons-react';
import { ArtistFilter } from './artist-filter';
import { YearRangeFilter } from './year-range-filter';
import { CategoryInputFilter } from './category-input-filter';
import { KeywordInputFilter } from './keyword-input-filter';
import styles from './filters-modal.module.css';

interface FiltersModalProps {
  fromYear?: number | null;
  toYear?: number | null;
  onYearRangeChange?: (fromYear: number | null, toYear: number | null) => void;
  artist?: number | null;
  onArtistChange?: (artist: number | null) => void;
  categories?: string[];
  onCategoriesChange?: (categories: string[]) => void;
  keywords?: string[];
  onKeywordsChange?: (keywords: string[]) => void;
}

export function FiltersModal({
  fromYear,
  toYear,
  onYearRangeChange,
  artist,
  onArtistChange,
  categories,
  onCategoriesChange,
  keywords,
  onKeywordsChange,
}: FiltersModalProps) {
  const [opened, setOpened] = useState(false);
  const [localArtist, setLocalArtist] = useState(artist || null);
  const [localFromYear, setLocalFromYear] = useState(fromYear);
  const [localToYear, setLocalToYear] = useState(toYear);
  const [localCategories, setLocalCategories] = useState(categories || []);
  const [localKeywords, setLocalKeywords] = useState(keywords || []);

  useEffect(() => {
    setLocalArtist(artist || null);
    setLocalFromYear(fromYear);
    setLocalToYear(toYear);
    setLocalCategories(categories || []);
    setLocalKeywords(keywords || []);
  }, [artist, fromYear, toYear, categories, keywords]);

  const handleYearRangeChange = (value: [Date | null, Date | null]) => {
    const [fromDate, toDate] = value;
    setLocalFromYear(fromDate ? fromDate.getFullYear() : null);
    setLocalToYear(toDate ? toDate.getFullYear() : null);
  };

  const handleArtistChange = (value: number) => {
    setLocalArtist(value);
  };

  const handleArtistSelect = (artistId: number | null, artistName: string) => {
    // Store the artist ID in localArtist (this will be used for the URL)
    setLocalArtist(artistId ? artistId : null);
  };

  const handleCategoriesChange = (value: string[]) => {
    setLocalCategories(value);
  };

  const handleKeywordsChange = (value: string[]) => {
    setLocalKeywords(value);
  };

  const handleApply = () => {
    if (onArtistChange) onArtistChange(localArtist);
    // We no longer need onArtistIdChange since artist field now contains the ID
    if (onYearRangeChange) onYearRangeChange(localFromYear, localToYear);
    if (onCategoriesChange) onCategoriesChange(localCategories);
    if (onKeywordsChange) onKeywordsChange(localKeywords);
    setOpened(false);
  };

  const handleCancel = () => {
    setLocalArtist(artist || null);
    setLocalFromYear(fromYear);
    setLocalToYear(toYear);
    setLocalCategories(categories || []);
    setLocalKeywords(keywords || []);
    setOpened(false);
  };

  return (
    <>
      <Button 
        variant="subtle" 
        onClick={() => setOpened(true)} 
        size="md" 
        radius="xl" 
        p={0} 
        w={40} 
        h={40} 
        style={{ minWidth: 'unset' }}
      >
        <IconFilter size={18} />
      </Button>
      
      <Modal 
        opened={opened} 
        onClose={handleCancel} 
        size="lg" 
        centered 
        overlayProps={{ 
          backgroundOpacity: 0.55, 
          blur: 3 
        }} 
        classNames={{ 
          content: styles.modalContent, 
          header: styles.modalHeader, 
          body: styles.modalBody 
        }} 
        title="Filter anpassen"
      >
        <Stack gap="lg">
          <div>
            <Title order={4} mb="xs">Kunstschaffende</Title>
            <ArtistFilter 
              value={localArtist} 
              onChange={handleArtistChange} 
              onArtistSelect={handleArtistSelect}
            />
          </div>
          
          <div>
            <Title order={4} mb="xs">Jahresbereich</Title>
            <YearRangeFilter 
              value={[
                localFromYear ? new Date(localFromYear, 0, 1) : null, 
                localToYear ? new Date(localToYear, 11, 31) : null
              ]} 
              onChange={handleYearRangeChange} 
            />
          </div>
          
          <div>
            <Title order={4} mb="xs">Kategorien</Title>
            <CategoryInputFilter value={localCategories} onChange={handleCategoriesChange} />
          </div>
          
          <div>
            <Title order={4} mb="xs">Schlüsselwörter</Title>
            <KeywordInputFilter value={localKeywords} onChange={handleKeywordsChange} />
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
