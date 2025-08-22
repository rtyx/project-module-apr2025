import { kunsthausDin } from '@/app/ui/fonts';
import { ColorSchemeScript } from '@mantine/core';
import '@mantine/core/styles.css';
import '@mantine/core/styles/Chip.css';
import '@mantine/core/styles/Chip.layer.css';
import '@mantine/dates/styles.css';
import { Providers } from './providers';
import { AppShellWrapper } from './ui/app-shell-wrapper';

export const metadata = {
  title: 'Mantine Next.js template',
  description: 'I am using Mantine with Next.js!',
};

export default function RootLayout({ children }: { children: any }) {
  return (
    <html lang="en" className={kunsthausDin.className} suppressHydrationWarning>
      <head>
        <ColorSchemeScript defaultColorScheme="auto" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <meta
          name="viewport"
          content="minimum-scale=1, initial-scale=1, width=device-width, user-scalable=no"
        />
        <title>KUNSTHAUS - Sammlung Online</title>
      </head>
      <body>
        <Providers>
          <AppShellWrapper>
            {children}
          </AppShellWrapper>
        </Providers>
      </body>
    </html>
  );
}
