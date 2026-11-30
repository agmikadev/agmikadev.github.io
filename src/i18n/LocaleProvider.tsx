import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { LocaleContext, type LocaleContextValue } from "./locale-context";
import {
  detectLocale,
  LOCALE_LANG,
  LOCALE_STORAGE_KEY,
  type Locale,
} from "./locale";
import { strings } from "./strings";

interface LocaleProviderProps {
  children: ReactNode;
}

/**
 * Owns the active locale. The initial value comes from `detectLocale()`; every
 * change persists to localStorage and keeps `document.documentElement.lang` in
 * sync so screen readers and `:lang()` styles agree with the copy.
 */
export const LocaleProvider: React.FC<LocaleProviderProps> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(detectLocale);

  useEffect(() => {
    document.documentElement.lang = LOCALE_LANG[locale];
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);

    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Private mode can block storage; the switch still works this session.
    }

    // Drop `?lang=` so a reload keeps the choice instead of re-applying the
    // param. The console stores its navigation state in history.state, which
    // replaceState must preserve.
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has("lang")) {
        url.searchParams.delete("lang");
        window.history.replaceState(
          window.history.state,
          "",
          `${url.pathname}${url.search}${url.hash}`,
        );
      }
    } catch {
      // Older browsers or a sandboxed context: the stored choice still applies.
    }
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, setLocale, t: strings[locale] }),
    [locale, setLocale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
};
