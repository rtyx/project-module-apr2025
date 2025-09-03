import { kunsthausDin } from '@/app/ui/fonts';
import { ColorSchemeScript } from '@mantine/core';
import React from 'react';
import '@mantine/core/styles.css';
import '@mantine/core/styles/Chip.css';
import '@mantine/core/styles/Chip.layer.css';
import '@mantine/dates/styles.css';
import { Providers } from './providers';

export const metadata = {
  title: 'KUNSTHAUS - Sammlung Online',
  description: 'Entdecken Sie die digitale Sammlung des Kunsthaus Zürich',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de" className={kunsthausDin.className} suppressHydrationWarning>
      <head>
        <ColorSchemeScript defaultColorScheme="auto" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <meta
          name="viewport"
          content="minimum-scale=1, initial-scale=1, width=device-width, user-scalable=no"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
