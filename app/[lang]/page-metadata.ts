import { getNestedTranslation, getTranslations } from '../i18n/utils';
import type { Locale } from '../i18n/settings';
import type { Metadata } from 'next';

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
