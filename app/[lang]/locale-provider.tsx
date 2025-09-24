'use client';

import { createContext, ReactNode, useMemo } from 'react';
import { Locale } from '../i18n/settings';

interface LocaleContextType {
  locale: Locale;
}

export const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

interface LocaleProviderProps {
  readonly children: ReactNode;
  readonly locale: Locale;
}

export function LocaleProvider({ children, locale }: LocaleProviderProps) {
  const value = useMemo(() => ({ locale }), [locale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
