import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Desktop } from "@/components/Desktop";
import { getDict, isLocale } from "@/i18n";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata({ params }: PageProps<"/[lang]/desktop">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "desktop/", getDict(lang).desktop) : {};
}

export default async function DesktopPage({ params }: PageProps<"/[lang]/desktop">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <Desktop t={getDict(lang)} lang={lang} />;
}
