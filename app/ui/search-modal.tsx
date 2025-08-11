import { Modal, TextInput } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

interface SearchModalProps {
  opened: boolean;
  onClose: () => void;
}

export function SearchModal({ opened, onClose }: SearchModalProps) {
  const [searchValue, setSearchValue] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();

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
        overlay: {
          backgroundColor: 'rgba(0, 0, 0, 0.3)',
        },
        content: {
          borderRadius: '24px',
          padding: '24px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        },
      }}
    >
      <div className="flex flex-col truncate">
        <div className="px-1.5">
          <div className="flex items-center gap-4 px-4">
            <IconSearch size={20} />
            <TextInput
              placeholder="Search images and videos"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={handleKeyDown}
              classNames={{
                input: 'flex w-full focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 border-none bg-transparent h-[50px] text-lg',
              }}
              maxLength={128}
              autoFocus
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}
