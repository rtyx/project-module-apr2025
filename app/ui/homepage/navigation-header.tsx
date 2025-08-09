'use client';

import { 
  Container, 
  Group, 
  Anchor,
  Image
} from '@mantine/core';
import Link from 'next/link';
import { ThemeSwitcher } from '@/app/ui/theme-switcher';
import classes from './navigation-header.module.css';

export function NavigationHeader() {

  const navigationLinks = [
    { label: 'Sammlung', href: '/artworks' },
    { label: 'Kunstschaffende', href: '/artists' },
  ];

  return (
    <header className={classes.header}>
      <Container size="lg">
        <Group justify="space-between" h={60}>
          {/* Logo */}
          <Anchor component={Link} href="/" className={classes.logoLink}>
            <Image
              src="/logo.png"
              alt="Kunsthaus Zürich"
              h={40}
              w="auto"
              className={classes.logo}
            />
          </Anchor>

          {/* Navigation links */}
          <Group gap="xl" visibleFrom="sm">
            {navigationLinks.map((link) => (
              <Anchor
                key={link.label}
                component={Link}
                href={link.href}
                fw={600}
                className={classes.navLink}
              >
                {link.label}
              </Anchor>
            ))}
          </Group>

          {/* Dark mode toggle */}
          <ThemeSwitcher />
        </Group>
      </Container>
    </header>
  );
}
