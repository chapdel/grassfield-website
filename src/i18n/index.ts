import fr from "./fr";
import en from "./en";

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

/** fr.ts is the source; en.ts must have its shape. */
export type Dict = typeof fr;

const dicts: Record<Locale, Dict> = { fr, en };

export function isLocale(v: string): v is Locale {
  return (locales as readonly string[]).includes(v);
}

export function getDict(lang: Locale): Dict {
  return dicts[lang];
}

export const otherLocale = (lang: Locale): Locale => (lang === "fr" ? "en" : "fr");
