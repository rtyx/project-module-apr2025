'use client';

import { useParams, usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { defaultLocale, isValidLocale, Locale, locales } from '../settings';
import { getNestedTranslation, getTranslations } from '../utils';

export function useTranslations() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  
  const [translations, setTranslations] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const locale = useMemo(() => {
    const paramLocale = params?.lang;
    if (typeof paramLocale === 'string' && isValidLocale(paramLocale)) {
      return paramLocale as Locale;
    }
    return defaultLocale;
  }, [params?.lang]);
  
  const otherLocales = useMemo(() => {
    return locales.filter(l => l !== locale);
  }, [locale]);
  
  useEffect(() => {
    async function loadTranslations() {
      setIsLoading(true);
      try {
        const trans = await getTranslations(locale);
        setTranslations(trans);
      } catch (error) {
        console.error('Failed to load translations:', error);
      } finally {
        setIsLoading(false);
      }
    }
    
    loadTranslations();
  }, [locale]);
  
  const t = useMemo(() => {
    return (key: string, defaultValue: string = '') => {
      if (!translations) return defaultValue;
      return getNestedTranslation(translations, key, defaultValue);
    };
  }, [translations]);
  
  const changeLocale = (newLocale: Locale) => {
    if (newLocale === locale) return;
    
    // Remove the current locale from the path and add the new one
    const pathWithoutLocale = pathname.replace(`/${locale}`, '');
    const newPath = `/${newLocale}${pathWithoutLocale}`;
    router.push(newPath);
  };
  
  return {
    locale,
    otherLocales,
    translations,
    isLoading,
    t,
    changeLocale,
  };
}
