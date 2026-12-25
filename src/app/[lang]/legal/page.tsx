import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Legal } from "@/components/Legal";
import { getDict, isLocale } from "@/i18n";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata({ params }: PageProps<"/[lang]/legal">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "legal/", getDict(lang).legal) : {};
}

export default async function LegalPage({ params }: PageProps<"/[lang]/legal">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <Legal t={getDict(lang)} lang={lang} />;
}
