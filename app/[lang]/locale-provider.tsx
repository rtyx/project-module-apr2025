'use client';

import { createContext, ReactNode, useContext, useMemo } from 'react';
import { Locale } from '../i18n/settings';

interface LocaleContextType {
  locale: Locale;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

export function useLocale() {
  const context = useContext(LocaleContext);
  if (context === undefined) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
}

interface LocaleProviderProps {
  readonly children: ReactNode;
  readonly locale: Locale;
}

export function LocaleProvider({ children, locale }: LocaleProviderProps) {
  const value = useMemo(() => ({ locale }), [locale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
