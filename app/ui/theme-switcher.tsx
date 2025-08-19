import { IconMoon, IconSun } from '@tabler/icons-react';
import { ActionIcon, Tooltip, useMantineColorScheme } from '@mantine/core';
import React from 'react';

export function ThemeSwitcher() {
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();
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
        {light ? <IconMoon></IconMoon> : <IconSun></IconSun>}
      </ActionIcon>
    </Tooltip>
  );
}
