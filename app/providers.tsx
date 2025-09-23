'use client';

import { MantineProvider } from '@mantine/core';
import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtoolsProvider } from './components/react-query-devtools';
import { queryClient } from './lib/query-client';
import { theme } from './theme';

export function Providers({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <MantineProvider theme={theme} defaultColorScheme="light">
      <QueryClientProvider client={queryClient}>
        {children}
        <ReactQueryDevtoolsProvider />
      </QueryClientProvider>
    </MantineProvider>
  );
}
