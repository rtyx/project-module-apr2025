import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { LanguageSwitcher } from '@/app/ui/language-switcher';
import { SearchModal } from '@/app/ui/search-modal';
import { ThemeSwitcher } from '@/app/ui/theme-switcher';
import Image from 'next/image';
import {
  Box,
  Button,
  Group,
  Stack,
  Text,
  Tooltip,
  useMantineColorScheme,
} from '@mantine/core';
import {
  IconHeart,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconPalette,
  IconSearch,
  IconUsers,
} from '@tabler/icons-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import styles from './sidebar.module.css';

interface SidebarProps {
  onCollapsedChange?: (collapsed: boolean) => void;
}

export function Sidebar({ onCollapsedChange }: SidebarProps = {}) {
  const { colorScheme } = useMantineColorScheme();
  const { t, locale } = useTranslations();
  const [mounted, setMounted] = useState(false);
  const [searchModalOpened, setSearchModalOpened] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Prevent hydration mismatch by only rendering after mount
  useEffect(() => {
    setMounted(true);

    // Load collapsed state from session storage
    const savedCollapsedState = sessionStorage.getItem('sidebar-collapsed');
    if (savedCollapsedState !== null) {
      setCollapsed(JSON.parse(savedCollapsedState));
    }
  }, []);

  // Notify parent of collapsed state changes and save to session storage
  useEffect(() => {
    onCollapsedChange?.(collapsed);

    // Save collapsed state to session storage
    if (mounted) {
      sessionStorage.setItem('sidebar-collapsed', JSON.stringify(collapsed));
    }
  }, [collapsed, onCollapsedChange, mounted]);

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
    <Box className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      {/* Collapse toggle button */}
      <Box className={styles.collapseToggle}>
        <Tooltip
          label={
            collapsed
              ? t('sidebar.expand', 'Expand sidebar')
              : t('sidebar.collapse', 'Collapse sidebar')
          }
          position="left"
        >
          <Button
            variant="subtle"
            size="xs"
            onClick={() => setCollapsed(!collapsed)}
            className={styles.collapseButton}
          >
            {collapsed ? (
              <IconLayoutSidebarLeftExpand size={16} />
            ) : (
              <IconLayoutSidebarLeftCollapse size={16} />
            )}
          </Button>
        </Tooltip>
      </Box>

      <Stack gap="xl" className={styles.sidebarContent}>
        {/* Logo section */}
        <Box className={styles.logoSection}>
          <Link href={'/'}>
            <Image
              src="/k.png"
              alt="K"
              width={collapsed ? 24 : 36}
              height={collapsed ? 24 : 36}
              className={light ? styles.inverted : undefined}
              style={{ display: 'block' }}
            />
          </Link>
        </Box>

        {/* Search button */}
        <Box className={styles.searchSection}>
          {collapsed ? (
            <Tooltip
              label={t('search.placeholder', 'Suchen...')}
              position="right"
            >
              <Button
                variant="filled"
                size="sm"
                radius="xl"
                className={styles.searchButton}
                onClick={() => setSearchModalOpened(true)}
                style={{ width: '100%', padding: '6px' }}
              >
                <IconSearch size={18} />
              </Button>
            </Tooltip>
          ) : (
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
              {t('search.placeholder', 'Suchen...')}
            </Button>
          )}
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
                {collapsed ? (
                  <Tooltip label={link.label} position="right">
                    <Group gap="xs" className={styles.navItem}>
                      <Box className={styles.navIcon}>{link.icon}</Box>
                    </Group>
                  </Tooltip>
                ) : (
                  <Group gap="xs" className={styles.navItem}>
                    <Box className={styles.navIcon}>{link.icon}</Box>
                    <Text size="sm" className={styles.navLabel}>
                      {link.label}
                    </Text>
                  </Group>
                )}
              </Link>
            ))}
            {libraryLinks.map(link => (
              <Link
                key={link.label}
                href={link.href}
                className={styles.navLink}
              >
                {collapsed ? (
                  <Tooltip label={link.label} position="right">
                    <Group gap="xs" className={styles.navItem}>
                      <Box className={styles.navIcon}>{link.icon}</Box>
                    </Group>
                  </Tooltip>
                ) : (
                  <Group gap="xs" className={styles.navItem}>
                    <Box className={styles.navIcon}>{link.icon}</Box>
                    <Text size="sm" className={styles.navLabel}>
                      {link.label}
                    </Text>
                  </Group>
                )}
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
