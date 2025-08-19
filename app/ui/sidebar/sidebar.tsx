import Link from 'next/link';
import {
  Box,
  Button,
  Image,
  Stack,
  Title,
  Text,
  Group,
  useMantineColorScheme,
  useMantineTheme,
} from '@mantine/core';
import React, { useState, useEffect } from 'react';
import styles from './sidebar.module.css';
import { ThemeSwitcher } from '@/app/ui/theme-switcher';
import { SIDEBAR_WIDTH } from '@/app/const';
import { SearchModal } from '@/app/ui/search-modal';
import {
  IconSearch,
  IconPalette,
  IconUsers,
  IconTags,
  IconRefresh,
  IconKey,
  IconHeart,
  IconBookmark,
} from '@tabler/icons-react';

export function Sidebar() {
  const { colorScheme } = useMantineColorScheme();
  const theme = useMantineTheme();
  const light = colorScheme === 'light';
  const [searchModalOpened, setSearchModalOpened] = useState(false);

  // Handle Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setSearchModalOpened(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navigationLinks = [
    { label: 'Sammlung', href: '/artworks', icon: <IconPalette size={18} /> },
    { label: 'Personen', href: '/persons', icon: <IconUsers size={18} /> },
    { label: 'Kategorien', href: '/categories', icon: <IconTags size={18} /> },
    {
      label: 'Bewegungen',
      href: '/movements',
      icon: <IconRefresh size={18} />,
    },
    {
      label: 'Schlüsselwörter',
      href: '/keywords',
      icon: <IconKey size={18} />,
    },
  ];

  const libraryLinks = [
    {
      label: 'Favoriten',
      href: '/artworks/favorites',
      icon: <IconHeart size={18} />,
    },
  ];

  return (
    <Box className={styles.sidebar}>
      <Stack gap="xl" className={styles.sidebarContent}>
        {/* Logo section */}
        <Box className={styles.logoSection}>
          <Link href={'/'}>
            <img
              src="/k.png"
              alt="K"
              width={36}
              height={36}
              className={light ? styles.inverted : undefined}
              style={{ display: 'block' }}
            />
          </Link>
        </Box>

        {/* Search button */}
        <Box className={styles.searchSection}>
          <Button
            variant="filled"
            size="sm"
            radius="xl"
            leftSection={<IconSearch size={18} />}
            rightSection={
              <Group gap={2} className={styles.shortcut}>
                <Text size="xs" c="dimmed">
                  ⌘
                </Text>
                <Text size="xs" c="dimmed">
                  K
                </Text>
              </Group>
            }
            className={styles.searchButton}
            onClick={() => setSearchModalOpened(true)}
            fullWidth
          >
            Suche...
          </Button>
        </Box>

        {/* Main navigation */}
        <Box className={styles.navSection}>
          <Stack gap="xs">
            {navigationLinks.map(link => (
              <Link
                key={link.label}
                href={link.href}
                className={styles.navLink}
              >
                <Group gap="xs" className={styles.navItem}>
                  <Box className={styles.navIcon}>{link.icon}</Box>
                  <Text size="sm" className={styles.navLabel}>
                    {link.label}
                  </Text>
                </Group>
              </Link>
            ))}
          </Stack>
        </Box>

        {/* Library section */}
        <Box className={styles.navSection}>
          <Text
            size="xs"
            fw={700}
            c="dimmed"
            tt="uppercase"
            lts={0.5}
            className={styles.sectionTitle}
          >
            Bibliothek
          </Text>
          <Stack gap="xs">
            {libraryLinks.map(link => (
              <Link
                key={link.label}
                href={link.href}
                className={styles.navLink}
              >
                <Group gap="xs" className={styles.navItem}>
                  <Box className={styles.navIcon}>{link.icon}</Box>
                  <Text size="sm" className={styles.navLabel}>
                    {link.label}
                  </Text>
                </Group>
              </Link>
            ))}
          </Stack>
        </Box>

        {/* Theme switcher at bottom */}
        <Box className={styles.themeSection}>
          <ThemeSwitcher />
        </Box>
      </Stack>

      {/* Search Modal */}
      <SearchModal
        opened={searchModalOpened}
        onClose={() => setSearchModalOpened(false)}
      />
    </Box>
  );
}
