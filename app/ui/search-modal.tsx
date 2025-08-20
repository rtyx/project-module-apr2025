import { Modal, TextInput, useMantineColorScheme } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useModalBackdrop } from './shared/modal-backdrop';

interface SearchModalProps {
  opened: boolean;
  onClose: () => void;
}

export function SearchModal({ opened, onClose }: SearchModalProps) {
  const [searchValue, setSearchValue] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();
  const { colorScheme } = useMantineColorScheme();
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
      <div className="flex items-center justify-center w-full">
        <div className="w-full max-w-xl">
          <TextInput
            placeholder="In der Sammlung suchen"
            value={searchValue}
            onChange={e => setSearchValue(e.target.value)}
            onKeyDown={handleKeyDown}
            leftSection={<IconSearch size={20} />}
            size="lg"
            radius="xl"
            styles={theme => ({
              input: {
                backgroundColor:
                  colorScheme === 'dark' ? theme.colors.dark[6] : 'white',
                border: 'none',
                fontSize: '18px',
                height: '56px',
                color:
                  colorScheme === 'dark' ? theme.white : theme.colors.gray[9],
                '&::placeholder': {
                  color:
                    colorScheme === 'dark'
                      ? theme.colors.gray[5]
                      : theme.colors.gray[6],
                },
              },
              leftSection: {
                color:
                  colorScheme === 'dark'
                    ? theme.colors.gray[5]
                    : theme.colors.gray[6],
              },
              wrapper: {
                backgroundColor:
                  colorScheme === 'dark' ? theme.colors.dark[6] : 'white',
                borderRadius: '12px',
                boxShadow:
                  colorScheme === 'dark'
                    ? '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.2)'
                    : '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
              },
            })}
            maxLength={128}
            autoFocus
          />
        </div>
      </div>
    </Modal>
  );
}
