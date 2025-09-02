'use client';

import { ActionIcon, Tooltip, useMantineColorScheme } from '@mantine/core';
import { IconMoon, IconSun } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import styles from './theme-switcher.module.css';

export function ThemeSwitcher() {
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();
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
        aria-label="Change theme"
      >
        <IconMoon size={20} />
      </ActionIcon>
    );
  }

  const light = colorScheme === 'light';

  return (
    <Tooltip label={light ? 'Dunkelmodus' : 'Hellmodus'}>
      <ActionIcon
        variant="subtle"
        size="lg"
        className={styles.trigger}
        onClick={() => toggleColorScheme()}
        aria-label="Change theme"
      >
        {light ? <IconMoon size={20} /> : <IconSun size={20} />}
      </ActionIcon>
    </Tooltip>
  );
}
