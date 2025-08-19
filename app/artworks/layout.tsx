'use client';

import React from 'react';
import { AppShell, useMantineColorScheme } from '@mantine/core';
import { Sidebar } from '@/app/ui/sidebar';
import { SIDEBAR_WIDTH, SIDEBAR_GAP } from '@/app/const';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { colorScheme } = useMantineColorScheme();
  const isLight = colorScheme === 'light';

  return (
    <AppShell
      navbar={{
        width: SIDEBAR_WIDTH,
        breakpoint: 'md',
        collapsed: { mobile: true },
      }}
      padding="xs"
      style={
        {
          background: 'transparent',
          '--sidebar-width': `${SIDEBAR_WIDTH}px`,
          '--sidebar-gap': `${SIDEBAR_GAP}px`,
        } as React.CSSProperties
      }
    >
      <AppShell.Navbar
        style={{
          background: isLight
            ? 'rgba(255, 255, 255, 0.6)'
            : 'rgba(26, 27, 30, 0.6)',
          backdropFilter: 'blur(8px) saturate(120%)',
          WebkitBackdropFilter: 'blur(8px) saturate(120%)',
          border: 'none',
        }}
      >
        <Sidebar />
      </AppShell.Navbar>

      <AppShell.Main style={{ background: 'transparent' }}>
        {children}
      </AppShell.Main>
    </AppShell>
  );
}
