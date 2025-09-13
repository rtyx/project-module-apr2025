import '@mantine/core/styles.css';
import '@mantine/core/styles/Chip.css';
import '@mantine/core/styles/Chip.layer.css';
import '@mantine/dates/styles.css';
import React from 'react';
import { Suspense } from 'react';
import { defaultLocale, Locale, locales } from '../i18n/settings';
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
    <LocaleProvider locale={locale}>
      <Suspense fallback={null}>
        <AppShellWrapper>{children}</AppShellWrapper>
      </Suspense>
    </LocaleProvider>
  );
}
