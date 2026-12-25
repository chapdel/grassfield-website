import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { getDict, locales } from "@/i18n";
import type { PageKey } from "@/components/Stack";
import { fraunces, inter } from "@/lib/fonts";
import { markPath } from "@/lib/product";
import "./globals.css";
import "@/components/pages.css";

// The page any wrong address gets. The host serves one file for every address, so it speaks both languages: a small stack,
// one plateau for each.
export const metadata: Metadata = {
  title: locales.map((l) => getDict(l).site.lost.title).join(" · "),
  robots: { index: false, follow: false },
};

const heights = [36, 48, 62];
const place = (i: number) => ({ "--ai": heights.slice(0, i).reduce((a, b) => a + b, 0), "--hi": heights[i], "--z": 10 + i }) as CSSProperties;
const names = { fr: "Français", en: "English" };

export default function NotFound() {
  return (
    <html lang="fr" className={`${inter.variable} ${fraunces.variable}`}>
      <body>
        <div className="stack lost" style={{ "--tall": heights.reduce((a, b) => a + b, 0) } as CSSProperties}>
          <header className="band" data-tone="green" style={place(0)}>
            {/* A full load: the root picks the visitor's language. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className="brand" href="/">
              <svg className="mark" viewBox="1.5 5.1 21 13.7" aria-hidden="true"><path d={markPath} /></svg>
              <b>Grassfield</b>
            </a>
          </header>
          <main>
            <section className="plane" data-tone="green" style={place(0)}>
              <div className="head">
                <h1>{getDict("fr").site.lost.h1}</h1>
                <p className="lead" lang="en"><b>{getDict("en").site.lost.h1}</b></p>
              </div>
            </section>
            {locales.map((lang, i) => {
              const s = getDict(lang).site;
              return (
                <div key={lang} lang={lang} className="contents">
                  <div className={i ? "band last" : "band"} data-tone={i ? "gold" : "lichen"} style={place(i + 1)}>
                    <h2><a href={`#${lang}`}><b>{names[lang]}</b><span>{s.lost.title}</span></a></h2>
                  </div>
                  <section className="plane" id={lang} data-tone={i ? "gold" : "lichen"} style={place(i + 1)} aria-label={names[lang]}>
                    <p>{s.lost.lead}</p>
                    <nav aria-label={s.pagesLabel}>
                      <a href={`/${lang}/`}>{s.lost.home}</a>
                      {(Object.keys(s.pages) as PageKey[]).map((key) => <a key={key} href={`/${lang}/${key}/`}>{s.pages[key]}</a>)}
                    </nav>
                  </section>
                </div>
              );
            })}
          </main>
        </div>
      </body>
    </html>
  );
}
