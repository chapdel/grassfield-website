import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { isLocale, locales } from "@/i18n";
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
  return {
    metadataBase: new URL(siteUrl),
    twitter: { card: "summary_large_image" }, // the title and the image come from each page's Open Graph (lib/meta.ts)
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
          <style>{".flat{display:block!important}.all7{display:grid!important}.acts{display:none}.zoom{height:auto!important}.stage{position:static!important;height:auto!important;min-height:0!important}.view,.show7,.act,.score,.seg,.way,.tl,.calm,.space,.sounds,.tiers,.line7,#app-name,#app-text,[data-copy]{display:none!important}.work,.seven,.test{height:auto!important;min-height:0!important}.work{padding-bottom:30px}.screen{flex:none;height:420px}.cues{gap:36px!important;padding-block:30px!important}.cue{grid-area:auto!important;opacity:1!important;visibility:visible!important}"}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
