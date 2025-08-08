'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { MantineProvider } from '@mantine/core';
import { queryClient } from './lib/query-client';
import { ReactQueryDevtoolsProvider } from './components/react-query-devtools';
import { theme } from './theme';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MantineProvider theme={theme} defaultColorScheme="light">
      <QueryClientProvider client={queryClient}>
        {children}
        <ReactQueryDevtoolsProvider />
      </QueryClientProvider>
    </MantineProvider>
  );
} 