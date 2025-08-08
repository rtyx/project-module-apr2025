import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/core/styles/Chip.css';
import '@mantine/core/styles/Chip.layer.css';
import React from 'react';
import { ColorSchemeScript, MantineProvider } from '@mantine/core';
import { theme } from '@/app/theme';
import { kunsthausDin } from '@/app/ui/fonts';

export const metadata = {
  title: 'Mantine Next.js template',
  description: 'I am using Mantine with Next.js!'
};

export default function RootLayout({ children }: { children: any }) {
  return (
    <html lang="en" className={kunsthausDin.className} suppressHydrationWarning>
    <head>
      <ColorSchemeScript />
      <link rel="shortcut icon" href="/favicon.ico" />
      <meta name="viewport" content="minimum-scale=1, initial-scale=1, width=device-width, user-scalable=no" />
      <title>KUNSTHAUS - interner Gesamtkatalog des bisher digitalisierten Bestandes</title>
    </head>
    <body>
    <MantineProvider theme={theme} defaultColorScheme="light">{children}</MantineProvider>
    </body>
    </html>
  );
}
