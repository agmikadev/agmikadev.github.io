import type { Locale } from "./locale";

/** Portuguese dictionary. Filled in by the UI-strings step. */
const pt = {};

export type Strings = typeof pt;

const en: Strings = {};

export const strings = { pt, en } satisfies Record<Locale, Strings>;
