import { locales } from '../i18n/settings';

export async function generateStaticParams() {
  return locales.map(locale => ({ lang: locale }));
}
