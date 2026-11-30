import { createContext } from "react";
import type { Locale } from "./locale";
import type { strings } from "./strings";

export type Dictionary = (typeof strings)["pt"];

export interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Dictionary;
}

export const LocaleContext = createContext<LocaleContextValue | null>(null);
