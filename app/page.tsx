import { redirect } from 'next/navigation';
import { defaultLocale } from './i18n/settings';
import { getTranslations, getNestedTranslation } from './i18n/utils';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const translations = await getTranslations(defaultLocale);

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

export default function RootPage() {
  redirect(`/${defaultLocale}`);
}
