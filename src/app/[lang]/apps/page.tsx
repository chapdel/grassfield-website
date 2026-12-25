import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Apps } from "@/components/Apps";
import { getDict, isLocale } from "@/i18n";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata({ params }: PageProps<"/[lang]/apps">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "apps/", getDict(lang).apps) : {};
}

export default async function AppsPage({ params }: PageProps<"/[lang]/apps">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <Apps t={getDict(lang)} lang={lang} />;
}
