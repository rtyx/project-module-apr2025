import { redirect } from 'next/navigation';
import { defaultLocale, type Locale } from '../i18n/settings';
import { getNestedTranslation, getTranslations } from '../i18n/utils';
import { HomePage } from '../ui/homepage';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = lang as Locale;
  const translations = await getTranslations(locale);

  const title = getNestedTranslation(
    translations,
    'homepage.title',
    'KUNSTHAUS - Sammlung Online'
  );
  const description = getNestedTranslation(
    translations,
    'homepage.subtitle',
    'Entdecken Sie die digitale Sammlung des Kunsthaus Zürich'
  );

  return {
    title,
    description,
  };
}

export default async function LocalePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  // If no locale is specified, redirect to default locale
  if (!lang) {
    redirect(`/${defaultLocale}`);
  }

  return (
    <Suspense fallback={null}>
      <HomePage />
    </Suspense>
  );
}
