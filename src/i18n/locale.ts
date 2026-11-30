export type Locale = "pt" | "en";

/** Where the switch stores the visitor's choice. */
export const LOCALE_STORAGE_KEY = "locale:v1";

/** `lang` attribute per locale (the CV and the copy are pt-BR / en). */
export const LOCALE_LANG: Record<Locale, string> = {
  pt: "pt-BR",
  en: "en",
};

const isLocale = (value: string | null): value is Locale =>
  value === "pt" || value === "en";

/**
 * `?lang=` wins over a stored choice, which wins over the browser language.
 * Brazilian browsers and the Portuguese test suite stay Portuguese; everyone
 * else gets English.
 */
export function detectLocale(): Locale {
  if (typeof window === "undefined") return "pt";

  try {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (isLocale(param)) return param;
  } catch {
    // A malformed URL should never break the page.
  }

  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    // Private mode can block storage; fall back to the browser language.
  }

  try {
    if (navigator.language?.toLowerCase().startsWith("pt")) return "pt";
  } catch {
    // No navigator (SSR/tests): default to Portuguese.
  }

  return "en";
}
