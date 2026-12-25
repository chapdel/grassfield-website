import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Faq } from "@/components/Faq";
import { getDict, isLocale } from "@/i18n";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata({ params }: PageProps<"/[lang]/faq">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "faq/", getDict(lang).faq) : {};
}

export default async function FaqPage({ params }: PageProps<"/[lang]/faq">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <Faq t={getDict(lang)} lang={lang} />;
}
