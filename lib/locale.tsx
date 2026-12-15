/**
 * Locale state for the whole app: the chosen language is remembered on the
 * device and drives text direction as well as copy.
 */

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { isLocale, isRTL, LOCALE_TAG, type Locale } from './i18n';
import { storage } from './storage';

type LocaleValue = {
  locale: Locale;
  rtl: boolean;
  setLocale: (locale: Locale) => void;
};

const LocaleContext = createContext<LocaleValue>({
  locale: 'ar',
  rtl: true,
  setLocale: () => {},
});

const STORAGE_KEY = 'app-locale';

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('ar');

  useEffect(() => {
    void storage.get<Locale>(STORAGE_KEY).then((saved) => {
      if (isLocale(saved)) setLocaleState(saved);
    });
  }, []);

  // On the web the document itself carries the language and direction.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.documentElement.lang = LOCALE_TAG[locale];
    document.documentElement.dir = isRTL(locale) ? 'rtl' : 'ltr';
  }, [locale]);

  const value = useMemo<LocaleValue>(
    () => ({
      locale,
      rtl: isRTL(locale),
      setLocale: (next: Locale) => {
        setLocaleState(next);
        void storage.set(STORAGE_KEY, next);
      },
    }),
    [locale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleValue {
  return useContext(LocaleContext);
}

/**
 * Alignment at the start of a line. Phones flip `left` and `right` inside a
 * right-to-left layout, so `left` already means the right edge for Arabic
 * there. The web does not flip them.
 */
export const startAlign = (rtl: boolean): 'left' | 'right' =>
  Platform.OS === 'web' && rtl ? 'right' : 'left';
