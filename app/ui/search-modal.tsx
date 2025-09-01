import { Modal, TextInput } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { parseAsString, useQueryState } from 'next-usequerystate';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import styles from './search-modal.module.css';
import { useModalBackdrop } from './shared/modal-backdrop';

interface SearchModalProps {
  opened: boolean;
  onClose: () => void;
}

export function SearchModal({ opened, onClose }: SearchModalProps) {
  const [searchValue, setSearchValue] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();

  // Use the same URL state management as the artworks page
  const [search, setSearch] = useQueryState(
    'search',
    parseAsString.withDefault('').withOptions({
      throttleMs: 800,
    })
  );

  const backdropStyles = useModalBackdrop();

  // Initialize search value from URL params
  useEffect(() => {
    const currentSearch = search || '';
    setSearchValue(currentSearch);
  }, [search]);

  // Only update local state when typing, don't trigger search
  const handleSearchChange = useCallback((value: string) => {
    setSearchValue(value);
  }, []);

  const handleSearch = useCallback(() => {
    if (searchValue.trim()) {
      // Update URL state with search query
      setSearch(searchValue.trim());
      
      // Determine current page and search target
      const currentPath = window.location.pathname;
      const isOnArtworksPage = currentPath.includes('/artworks');
      const isOnPersonsPage = currentPath.includes('/persons');
      
      // Navigate to appropriate page with search query
      const params = new URLSearchParams(searchParams);
      params.set('search', searchValue.trim());

      if (isOnArtworksPage) {
        // Already on artworks page, just update the URL
        router.replace(`/artworks?${params.toString()}`);
      } else if (isOnPersonsPage) {
        // Already on persons page, just update the URL
        router.replace(`/persons?${params.toString()}`);
      } else {
        // Not on either page, default to artworks search
        router.push(`/artworks?${params.toString()}`);
      }
    }
    onClose();
  }, [searchValue, router, searchParams, onClose, setSearch]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleSearch();
    } else if (event.key === 'Escape') {
      onClose();
    }
  };

  // Get placeholder text based on current page
  const getPlaceholderText = () => {
    if (typeof window === 'undefined') {
      return 'Suchen...';
    }
    const currentPath = window.location.pathname;
    if (currentPath.includes('/persons')) {
      return 'Nach Künstlernamen suchen...';
    }
    return 'Suchen...';
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      size="lg"
      centered
      withCloseButton={false}
      closeOnClickOutside={true}
      closeOnEscape={true}
      styles={{
        ...backdropStyles,
        content: {
          backgroundColor: 'transparent',
          border: 'none',
          boxShadow: 'none',
          padding: 0,
        },
      }}
    >
      <div className={styles.searchContainer}>
        <div className={styles.searchWrapper}>
          <TextInput
            placeholder={getPlaceholderText()}
            value={searchValue}
            onChange={e => handleSearchChange(e.target.value)}
            onKeyDown={handleKeyDown}
            leftSection={<IconSearch size={20} />}
            size="lg"
            radius="xl"
            classNames={{
              input: styles.searchInput,
              section: styles.searchLeftSection,
              wrapper: styles.searchWrapper,
            }}
            maxLength={128}
            autoFocus
          />
        </div>
      </div>
    </Modal>
  );
}
