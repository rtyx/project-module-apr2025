'use client';

import { ActionIcon, Tooltip, useMantineColorScheme } from '@mantine/core';
import { IconMoon, IconSun } from '@tabler/icons-react';
import { useEffect, useState } from 'react';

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
        variant="default"
        size="input-sm"
        color="light"
        style={{
          background: 'rgba(255, 255, 255, 0.15)',
          backdropFilter: 'blur(8px) saturate(120%)',
          WebkitBackdropFilter: 'blur(8px) saturate(120%)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          transition: 'all 200ms ease',
        }}
      >
        <IconMoon />
      </ActionIcon>
    );
  }

  const light = colorScheme === 'light';

  return (
    <Tooltip label={light ? 'Dunkelmodus' : 'Hellmodus'}>
      <ActionIcon
        variant="default"
        size="input-sm"
        color={light ? 'light' : 'dark'}
        onClick={() => toggleColorScheme()}
        style={{
          background: light
            ? 'rgba(255, 255, 255, 0.15)'
            : 'rgba(0, 0, 0, 0.25)',
          backdropFilter: 'blur(8px) saturate(120%)',
          WebkitBackdropFilter: 'blur(8px) saturate(120%)',
          border: light
            ? '1px solid rgba(255, 255, 255, 0.2)'
            : '1px solid rgba(255, 255, 255, 0.1)',
          transition: 'all 200ms ease',
        }}
      >
        {light ? <IconMoon /> : <IconSun />}
      </ActionIcon>
    </Tooltip>
  );
}
