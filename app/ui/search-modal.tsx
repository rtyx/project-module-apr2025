import { Modal, TextInput } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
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

  const backdropStyles = useModalBackdrop();

  // Initialize search value from URL params
  useEffect(() => {
    const currentSearch = searchParams.get('search') || '';
    setSearchValue(currentSearch);
  }, [searchParams]);

  const handleSearch = useCallback(() => {
    if (searchValue.trim()) {
      // Navigate to artworks page with search query
      const params = new URLSearchParams(searchParams);
      params.set('search', searchValue.trim());

      // If we're already on the artworks page, just update the URL
      if (window.location.pathname === '/artworks') {
        router.replace(`/artworks?${params.toString()}`);
      } else {
        router.push(`/artworks?${params.toString()}`);
      }
    }
    onClose();
  }, [searchValue, router, searchParams, onClose]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleSearch();
    } else if (event.key === 'Escape') {
      onClose();
    }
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
            placeholder="Suchen..."
            value={searchValue}
            onChange={e => setSearchValue(e.target.value)}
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
