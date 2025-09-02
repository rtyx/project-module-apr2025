'use client';

import { SIDEBAR_GAP, SIDEBAR_WIDTH, SIDEBAR_WIDTH_COLLAPSED } from '@/app/const';
import { AppShell, useMantineColorScheme } from '@mantine/core';
import { useEffect, useState } from 'react';
import { IIIFViewerProvider } from './artworks/iiif-viewer-provider';
import { Sidebar } from './sidebar';

export function AppShellWrapper({ children }: { children: React.ReactNode }) {
  const { colorScheme } = useMantineColorScheme();
  const [mounted, setMounted] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Prevent hydration mismatch by only rendering after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  // Use a default light theme style until mounted to prevent hydration mismatch
  const isLight = mounted ? colorScheme === 'light' : true;
  
  // Calculate current sidebar width based on collapsed state
  const currentSidebarWidth = sidebarCollapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH;

  return (
    <IIIFViewerProvider>
              <AppShell
          navbar={{
            width: currentSidebarWidth,
            breakpoint: 'md',
            collapsed: { mobile: true },
          }}
          padding="xs"
          style={
            {
              background: 'transparent',
              '--sidebar-width': `${currentSidebarWidth}px`,
              '--sidebar-width-collapsed': `${SIDEBAR_WIDTH_COLLAPSED}px`,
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
          <Sidebar onCollapsedChange={setSidebarCollapsed} />
        </AppShell.Navbar>

        <AppShell.Main style={{ background: 'transparent' }}>
          {children}
        </AppShell.Main>
      </AppShell>
    </IIIFViewerProvider>
  );
}
