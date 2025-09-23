import { redirect } from 'next/navigation';
import { defaultLocale } from './i18n/settings';
export { generateMetadata } from './page-metadata';

export default function RootPage() {
  redirect(`/${defaultLocale}`);
}
