import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Download } from "@/components/Download";
import { getDict, isLocale } from "@/i18n";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata({ params }: PageProps<"/[lang]/download">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "download/", getDict(lang).download) : {};
}

export default async function DownloadPage({ params }: PageProps<"/[lang]/download">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <Download t={getDict(lang)} lang={lang} />;
}
