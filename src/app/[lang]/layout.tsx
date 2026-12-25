import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { getDict, isLocale, locales } from "@/i18n";
import { fraunces, inter } from "@/lib/fonts";
import { siteUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#27723F" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDict(lang).site;
  return {
    metadataBase: new URL(siteUrl),
    openGraph: { type: "website", siteName: "Grassfield", locale: lang === "fr" ? "fr_FR" : "en_GB", images: [{ url: "/og.png", width: 1200, height: 630, alt: t.ogAlt }] },
    twitter: { card: "summary_large_image", images: ["/og.png"] },
    robots: { index: false, follow: false }, // flipped on at public launch, after the legal review
  };
}

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} className={`${inter.variable} ${fraunces.variable}`}>
      <head>
        {/* Without JavaScript nothing moves: the camera's words are read one after the other. */}
        <noscript>
          <style>{".zoom{height:auto!important}.stage{position:static!important;height:auto!important;min-height:0!important}.view,.show7,.act,.seg,.way,.tl,[data-copy]{display:none!important}.cues{gap:36px!important;padding-block:30px!important}.cue{grid-area:auto!important;opacity:1!important;visibility:visible!important}"}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
