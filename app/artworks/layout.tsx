'use client';

import React from 'react';
import {AppShell} from "@mantine/core";
import {Header} from "@/app/ui/header";
import {HEADER_HEIGHT} from "@/app/const";

export default function Layout({children}: { children: React.ReactNode }) {
  return (
    <AppShell header={{height: HEADER_HEIGHT}} padding="md">
      <AppShell.Header>
        <Header></Header>
      </AppShell.Header>

      <AppShell.Main>{children}</AppShell.Main>
    </AppShell>
  );
} 