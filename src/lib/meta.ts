import type { Metadata } from "next";
import type { Locale } from "@/i18n";

/** Every page's path after the language. */
export const pagePaths = ["", "desktop/", "apps/", "security/", "os/", "faq/", "download/", "legal/"] as const;

/** Title, description, canonical address, language alternates and Open Graph of the page at /[lang]/<path>. */
export function pageMeta(lang: Locale, path: (typeof pagePaths)[number], { title, description }: { title: string; description: string }): Metadata {
  const url = `/${lang}/${path}`;
  return {
    title,
    description,
    alternates: { canonical: url, languages: { fr: `/fr/${path}`, en: `/en/${path}`, "x-default": `/fr/${path}` } },
    // The images and the rest come from the layout: Next replaces the whole object, so they are repeated here.
    openGraph: { type: "website", siteName: "Grassfield", locale: lang === "fr" ? "fr_FR" : "en_GB", title, description, url, images: [{ url: "/og.png", width: 1200, height: 630 }] },
  };
}
