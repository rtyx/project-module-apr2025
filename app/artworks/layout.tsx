'use client';

import React from 'react';
import {AppShell, useMantineColorScheme} from "@mantine/core";
import {Header} from "@/app/ui/header";
import {HEADER_HEIGHT} from "@/app/const";

export default function Layout({children}: { children: React.ReactNode }) {
  const { colorScheme } = useMantineColorScheme();
  const isLight = colorScheme === 'light';
  
  return (
    <AppShell header={{height: HEADER_HEIGHT}} padding="md" style={{ background: 'transparent' }}>
      <AppShell.Header style={{ 
        background: isLight 
          ? 'rgba(255, 255, 255, 0.6)' 
          : 'rgba(26, 27, 30, 0.6)', 
        backdropFilter: 'blur(8px) saturate(120%)',
        WebkitBackdropFilter: 'blur(8px) saturate(120%)',
        borderBottom: isLight 
          ? '1px solid rgba(0, 0, 0, 0.1)' 
          : '1px solid rgba(255, 255, 255, 0.15)',
        boxShadow: 'none'
      }}>
        <Header></Header>
      </AppShell.Header>

      <AppShell.Main style={{ background: 'transparent' }}>{children}</AppShell.Main>
    </AppShell>
  );
} 