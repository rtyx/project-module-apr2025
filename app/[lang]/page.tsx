import { redirect } from 'next/navigation';
import { defaultLocale } from '../i18n/settings';
import { HomePage } from '../ui/homepage';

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

  return <HomePage />;
}
