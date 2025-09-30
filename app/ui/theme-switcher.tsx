'use client';

/**
 * @fileoverview Theme switcher component for dark/light mode toggle
 *
 * Provides a button to switch between light and dark themes using Mantine's
 * color scheme system. Includes hydration-safe rendering and accessibility features.
 *
 * @module ui/theme-switcher
 */

import { ActionIcon, Tooltip, useMantineColorScheme } from '@mantine/core';
import { IconMoon, IconSun } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { useTranslations } from '../i18n/hooks/use-translations';
import styles from './theme-switcher.module.css';

/**
 * Theme switcher component with hydration-safe rendering.
 *
 * Features:
 * - Toggle between light and dark modes
 * - Hydration mismatch prevention
 * - Accessible tooltip labels (localized)
 * - Icon changes based on current theme
 * - Loading state during SSR/hydration
 *
 * @returns JSX element containing the theme switcher button
 *
 * @example
 * ```tsx
 * <header>
 *   <nav>...</nav>
 *   <ThemeSwitcher />
 * </header>
 * ```
 */
export function ThemeSwitcher() {
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();
  const { t } = useTranslations();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch by only rendering after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <ActionIcon
        variant="subtle"
        size="lg"
        className={styles.trigger}
        aria-label={t('theme.changeTheme', 'Change theme')}
      >
        <IconMoon size={20} />
      </ActionIcon>
    );
  }

  const light = colorScheme === 'light';

  return (
    <Tooltip
      label={
        light
          ? t('theme.switchToDark', 'Switch to dark mode')
          : t('theme.switchToLight', 'Switch to light mode')
      }
    >
      <ActionIcon
        variant="subtle"
        size="lg"
        className={styles.trigger}
        onClick={() => toggleColorScheme()}
        aria-label={t('theme.changeTheme', 'Change theme')}
      >
        {light ? <IconMoon size={20} /> : <IconSun size={20} />}
      </ActionIcon>
    </Tooltip>
  );
}
