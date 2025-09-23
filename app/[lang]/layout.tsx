import '@mantine/core/styles.css';
import '@mantine/core/styles/Chip.css';
import '@mantine/core/styles/Chip.layer.css';
import '@mantine/dates/styles.css';
import React, { Suspense } from 'react';
import { defaultLocale, Locale, locales } from '../i18n/settings';
import { AppShellWrapper } from '../ui/app-shell-wrapper';
import { LocaleProvider } from './locale-provider';
import { generateStaticParams } from './layout-utils';

export { generateStaticParams };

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
