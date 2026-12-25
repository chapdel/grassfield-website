import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Os } from "@/components/Os";
import { getDict, isLocale } from "@/i18n";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata({ params }: PageProps<"/[lang]/os">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "os/", getDict(lang).os) : {};
}

export default async function OsPage({ params }: PageProps<"/[lang]/os">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <Os t={getDict(lang)} lang={lang} />;
}
