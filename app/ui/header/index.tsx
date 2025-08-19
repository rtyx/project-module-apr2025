import Link from 'next/link';
import {
  Anchor,
  Box,
  Group,
  Image,
  Stack,
  Title,
  useMantineColorScheme,
  useMantineTheme,
} from '@mantine/core';
import React from 'react';
import styles from './header.module.css';
import { ThemeSwitcher } from '@/app/ui/theme-switcher';
import { HEADER_HEIGHT } from '@/app/const';

export function Header() {
  const { colorScheme } = useMantineColorScheme();
  const theme = useMantineTheme();
  const light = colorScheme === 'light';

  const navigationLinks = [
    { label: 'Sammlung', href: '/artworks' },
    { label: 'Personen', href: '/persons' },
  ];

  return (
    <Group
      justify="space-between"
      align="center"
      pl={12}
      pr={12}
      h={HEADER_HEIGHT}
      className={styles.header}
    >
      {/* Logo and subtitle - left side */}
      <Group align="center" gap="xl">
        <Stack gap={0} align="flex-start">
          <Link href={'/'}>
            <Image
              src="/logo.png"
              alt="Kunshaus Zürich"
              w={300}
              mt={-12}
              className={light ? undefined : styles.inverted}
            ></Image>
          </Link>
          <Link href={'/'} className={styles.subtitleLink}>
            <Title
              mt={-10}
              order={2}
              lineClamp={1}
              size={12}
              className={styles.subtitle}
              style={{
                background: light
                  ? 'rgba(0, 0, 0, 0.9)'
                  : 'rgba(255, 255, 255, 0.9)',
                color: light ? '#fff' : '#000',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                border: light
                  ? '1px solid rgba(255, 255, 255, 0.2)'
                  : '1px solid rgba(0, 0, 0, 0.2)',
                borderRadius: 0,
                marginLeft: '16px',
              }}
              pl={8}
              pr={8}
            >
              Sammlung Online
            </Title>
          </Link>
        </Stack>

        {/* Navigation links - after logo */}
        <Group gap="xl" visibleFrom="sm">
          {navigationLinks.map(link => (
            <Anchor
              key={link.label}
              component={Link}
              href={link.href}
              fw={600}
              className={styles.navLink}
            >
              {link.label}
            </Anchor>
          ))}
        </Group>
      </Group>

      {/* Theme switcher - right side */}
      <ThemeSwitcher />
    </Group>
  );
}
