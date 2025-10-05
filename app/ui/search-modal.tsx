/**
 * @fileoverview Global search modal component
 *
 * Provides a centralized search interface that can be triggered from anywhere in the app.
 * Intelligently routes searches to the appropriate listing page (artworks or persons)
 * based on current location and context.
 *
 * @module ui/search-modal
 */

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { Modal, TextInput } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { parseAsString, useQueryState } from 'nuqs';
import React, { useCallback, useEffect, useState } from 'react';
import styles from './search-modal.module.css';
import { useModalBackdrop } from './shared/modal-backdrop';

/**
 * Props for the SearchModal component
 */
interface SearchModalProps {
  /** Whether the modal is currently open */
  readonly opened: boolean;
  /** Callback fired when the modal should be closed */
  readonly onClose: () => void;
}

/**
 * Global search modal component with intelligent routing.
 *
 * Features:
 * - Context-aware search routing (artworks vs persons)
 * - URL state synchronization
 * - Language prefix preservation
 * - Keyboard navigation (Enter to search, Escape to close)
 * - Responsive backdrop styling
 *
 * @param props - Component properties
 * @returns JSX element containing the search modal
 *
 * @example
 * ```tsx
 * const [isSearchOpen, setIsSearchOpen] = useState(false);
 *
 * return (
 *   <>
 *     <button onClick={() => setIsSearchOpen(true)}>Search</button>
 *     <SearchModal
 *       opened={isSearchOpen}
 *       onClose={() => setIsSearchOpen(false)}
 *     />
 *   </>
 * );
 * ```
 */
export function SearchModal({ opened, onClose }: SearchModalProps) {
  const { t } = useTranslations();
  const [searchValue, setSearchValue] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();

  // Use the same URL state management as the artworks page
  const [search, _setSearch] = useQueryState(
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

  /**
   * Handles search execution with intelligent routing based on current page context.
   * Preserves language prefixes and relevant URL parameters while navigating.
   */
  const handleSearch = useCallback(() => {
    if (searchValue.trim()) {
      // Determine current page and search target
      const currentPath = window.location.pathname;

      // Extract language prefix if present
      const langMatch = currentPath.match(/^\/([a-z]{2})\//);
      const langPrefix = langMatch ? `/${langMatch[1]}` : '';

      const isOnArtworksListingPage =
        currentPath === '/artworks' || currentPath.match(/^\/[a-z]{2}\/artworks$/);
      const isOnArtworkDetailPage =
        currentPath.includes('/artworks/') &&
        currentPath !== '/artworks' &&
        !currentPath.match(/^\/[a-z]{2}\/artworks$/);
      const isOnPersonsListingPage =
        currentPath === '/persons' || currentPath.match(/^\/[a-z]{2}\/persons$/);
      const isOnPersonDetailPage =
        currentPath.includes('/persons/') &&
        currentPath !== '/persons' &&
        !currentPath.match(/^\/[a-z]{2}\/persons$/);

      // Navigate to appropriate page with search query
      // Only copy over relevant search parameters, excluding backUrl
      const params = new URLSearchParams();
      for (const [key, value] of searchParams.entries()) {
        if (key !== 'backUrl') {
          params.set(key, value);
        }
      }
      params.set('search', searchValue.trim());

      let targetUrl = '';
      if (isOnArtworksListingPage) {
        // Already on artworks listing page, just update the URL
        targetUrl = `${langPrefix}/artworks?${params.toString()}`;
        router.replace(targetUrl);
      } else if (isOnArtworkDetailPage) {
        // On artwork detail page, navigate to artworks listing with search
        targetUrl = `${langPrefix}/artworks?${params.toString()}`;
        router.push(targetUrl);
      } else if (isOnPersonsListingPage) {
        // Already on persons listing page, just update the URL
        targetUrl = `${langPrefix}/persons?${params.toString()}`;
        router.replace(targetUrl);
      } else if (isOnPersonDetailPage) {
        // On person detail page, navigate to persons listing with search
        targetUrl = `${langPrefix}/persons?${params.toString()}`;
        router.push(targetUrl);
      } else {
        // Not on either page, default to artworks search
        targetUrl = `${langPrefix}/artworks?${params.toString()}`;
        router.push(targetUrl);
      }
    }
    onClose();
  }, [searchValue, router, searchParams, onClose]);

  /**
   * Handles keyboard interactions in the search input.
   * Enter: Execute search, Escape: Close modal
   */
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleSearch();
    } else if (event.key === 'Escape') {
      onClose();
    }
  };

  /**
   * Returns context-appropriate placeholder text based on current page.
   * Provides specific hints for persons vs general search.
   */
  const getPlaceholderText = () => {
    if (typeof window === 'undefined') {
      return t('search.modal.generalPlaceholder');
    }
    const currentPath = window.location.pathname;
    if (currentPath.includes('/persons')) {
      return t('search.modal.artistsPlaceholder');
    }
    return t('search.modal.generalPlaceholder');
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
            data-testid="search-input"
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
