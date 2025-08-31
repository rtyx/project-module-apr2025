import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { LanguageSwitcher } from '@/app/ui/language-switcher';
import { SearchModal } from '@/app/ui/search-modal';
import { ThemeSwitcher } from '@/app/ui/theme-switcher';
import {
  Box,
  Button,
  Group,
  Stack,
  Text,
  useMantineColorScheme,
} from '@mantine/core';
import {
  IconHeart,
  IconPalette,
  IconSearch,
  IconUsers,
} from '@tabler/icons-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import styles from './sidebar.module.css';

export function Sidebar() {
  const { colorScheme } = useMantineColorScheme();
  const { t, locale } = useTranslations();
  const [mounted, setMounted] = useState(false);
  const [searchModalOpened, setSearchModalOpened] = useState(false);

  // Prevent hydration mismatch by only rendering after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  // Use a default light theme until mounted to prevent hydration mismatch
  const light = mounted ? colorScheme === 'light' : true;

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
    {
      label: t('navigation.artworks', 'Sammlung'),
      href: `/${locale}/artworks`,
      icon: <IconPalette size={18} />,
    },
    {
      label: t('navigation.persons', 'Personen'),
      href: `/${locale}/persons`,
      icon: <IconUsers size={18} />,
    },
  ];

  const libraryLinks = [
    {
      label: t('navigation.favorites', 'Favoriten'),
      href: `/${locale}/artworks/favorites`,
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
            {t('search.placeholder', 'Suche...')}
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
            {t('sidebar.library', 'Bibliothek')}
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

        {/* Language switcher */}
        <Box className={styles.languageSection}>
          <LanguageSwitcher />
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
