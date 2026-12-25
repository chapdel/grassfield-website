import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Security } from "@/components/Security";
import { getDict, isLocale } from "@/i18n";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata({ params }: PageProps<"/[lang]/security">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMeta(lang, "security/", getDict(lang).security) : {};
}

export default async function SecurityPage({ params }: PageProps<"/[lang]/security">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <Security t={getDict(lang)} lang={lang} />;
}
