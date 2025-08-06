import Link from 'next/link';
import { Box, Group, Image, Stack, Title, useMantineColorScheme, useMantineTheme } from '@mantine/core';
import React from 'react';
import styles from './header.module.css';
import { ThemeSwitcher } from '@/app/ui/theme-switcher';
import { HEADER_HEIGHT } from '@/app/const';

export function Header() {
  const { colorScheme } = useMantineColorScheme();
  const theme = useMantineTheme();
  const light = colorScheme === 'light';

  return <Group justify="space-between" align="center" pl={12} pr={12} h={HEADER_HEIGHT}>
    <Box></Box>
    <Stack gap={0} align="center">
      <Link href={'/artworks'}>
        <Image src="/logo.png" alt="Kunshaus Zürich" w={400} mt={-12}
               className={light ? undefined : styles.inverted}></Image>
      </Link>
      <Title mt={-10} order={2} lineClamp={1} size={12} bg={theme.colors.dark[5]} c={theme.colors.gray[1]} pl={8}
             pr={8}>
        interner Gesamtkatalog des bisher digitalisierten
        Bestandes</Title>
    </Stack>
    <Box ml={-36}><ThemeSwitcher></ThemeSwitcher></Box>
  </Group>;
} 