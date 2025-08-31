import { kunsthausDin } from '@/app/ui/fonts';
import { ColorSchemeScript } from '@mantine/core';
import '@mantine/core/styles.css';
import '@mantine/core/styles/Chip.css';
import '@mantine/core/styles/Chip.layer.css';
import '@mantine/dates/styles.css';
import { defaultLocale, Locale, locales } from '../i18n/settings';
import { Providers } from '../providers';
import { AppShellWrapper } from '../ui/app-shell-wrapper';
import { LocaleProvider } from './locale-provider';

export async function generateStaticParams() {
  return locales.map(locale => ({ lang: locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = locales.includes(lang as Locale)
    ? (lang as Locale)
    : defaultLocale;

  return (
    <html
      lang={locale}
      className={kunsthausDin.className}
      suppressHydrationWarning
    >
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
          <LocaleProvider locale={locale}>
            <AppShellWrapper>{children}</AppShellWrapper>
          </LocaleProvider>
        </Providers>
      </body>
    </html>
  );
}
