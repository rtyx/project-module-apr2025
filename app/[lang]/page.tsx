import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { defaultLocale } from '../i18n/settings';
import { HomePage } from '../ui/homepage';

export default async function LocalePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;

  // If no locale is specified, redirect to the default locale
  if (!lang) {
    redirect(`/${defaultLocale}`);
  }

  return (
    <Suspense fallback={null}>
      <HomePage />
    </Suspense>
  );
}
