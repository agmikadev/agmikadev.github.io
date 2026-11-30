import { useContext } from "react";
import { LocaleContext, type LocaleContextValue } from "./locale-context";

/** Current locale, the switch setter and the active dictionary. */
export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext);

  if (!context) {
    throw new Error("useLocale must be used inside a LocaleProvider");
  }

  return context;
}
