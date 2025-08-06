import {IconMoon, IconSun} from "@tabler/icons-react";
import {ActionIcon, Tooltip, useMantineColorScheme} from "@mantine/core";
import React from "react";

export function ThemeSwitcher() {
  const {colorScheme, toggleColorScheme} = useMantineColorScheme();
  const light = colorScheme === 'light';

  return <Tooltip label={light ? 'Dunkelmodus' : 'Hellmodus'}>
    <ActionIcon variant="default" size="input-sm"
                color={light ? 'light' : 'dark'}
                onClick={() => toggleColorScheme()}>
      {light ? <IconMoon></IconMoon> : <IconSun></IconSun>}
    </ActionIcon>
  </Tooltip>
} 