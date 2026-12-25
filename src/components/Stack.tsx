import { Fragment, type CSSProperties, type ReactNode } from "react";
import { otherLocale, type Dict, type Locale } from "@/i18n";
import { markPath } from "@/lib/product";
import { release } from "@/lib/release";
import { StackScene } from "./StackScene";

export type Tone = "green" | "surface" | "lichen" | "lake" | "forest" | "terre" | "gold";
export type Plateau = { id: string; title: string; note?: string; tone: Tone; body: ReactNode };
export type PageKey = keyof Dict["site"]["pages"];

/** The pages the header shows, then every page of the site map. */
const main: PageKey[] = ["desktop", "apps", "security", "os", "faq"];
const all: PageKey[] = ["download", ...main, "legal"];

// The stack is a landscape in perspective: thin fields near the horizon, thick ones near the reader. px, before --k.
function heights(n: number): number[] {
  const mid = n - 2;
  const more = mid > 7 ? 12 : 19; // a tall stack leaves less to read
  return [36, ...Array.from({ length: mid }, (_, i) => Math.round(26 + more * (i / Math.max(1, mid - 1)) ** 1.25)), 62];
}

/**
 * The form of the site. A page is a stack of plateaus: each one's band sticks to the top once read and waits at the
 * bottom until reached, so the stack is also the table of contents. The first plateau stands under the site's header, the
 * last one is always Install. On a phone one band at a time stays at the top and Menu opens the whole stack.
 */
export function Stack({ t, lang, path, first, plateaus, install }: {
  t: Dict;
  lang: Locale;
  /** The page's path after the language, "" for home. */
  path: string;
  first: ReactNode;
  plateaus: Plateau[];
  /** What the Install plateau holds above the footer. */
  install: ReactNode;
}) {
  const s = t.site;
  const other = otherLocale(lang);
  const bands: Plateau[] = [...plateaus, { id: "install", title: s.install.title, note: s.install.note, tone: "gold", body: install }];
  const h = heights(bands.length + 1);
  const place = (i: number): CSSProperties =>
    ({ "--ai": h.slice(0, i).reduce((a, b) => a + b, 0), "--hi": h[i], "--g": (40 / (h[i]! * 0.56)).toFixed(2), "--z": 10 + i }) as CSSProperties;
  const last = bands.length - 1;

  const brand = (
    <a className="brand" href={path ? `/${lang}/` : "#top"}>
      <svg className="mark" aria-hidden="true"><use href="#mark" /></svg>
      <b>Grassfield</b>
    </a>
  );
  const language = <a className="lang" href={`/${other}/${path}`} hrefLang={other} lang={other}>{s.other}</a>;
  const link = (key: PageKey) => (
    <a key={key} href={`/${lang}/${key}/`} aria-current={path === `${key}/` ? "page" : undefined}>{s.pages[key]}</a>
  );

  return (
    <div className="stack" style={{ "--tall": h.reduce((a, b) => a + b, 0) } as CSSProperties}>
      <a className="skip" href={`#${bands[0]!.id}`}>{s.skip}</a>
      <header className="band" data-tone="green" style={place(0)}>
        {brand}
        <nav aria-label={s.pagesLabel}>{main.map(link)}</nav>
        {language}
      </header>
      {/* Without JavaScript the link goes to the site map at the end of the page. */}
      <nav aria-label={s.menu}><a className="btn pill" id="menu-open" href="#pages" aria-haspopup="dialog">{s.menu}</a></nav>
      <dialog className="sheet" id="menu" aria-label={s.menu}>
        <div className="sheet-top" data-tone="green">
          {brand}
          {language}
          <button type="button" className="btn pill" id="menu-close">{s.close}</button>
        </div>
        <nav className="sheet-bands" aria-label={s.sectionsLabel}>
          {bands.map((b) => (
            <a key={b.id} href={`#${b.id}`} data-tone={b.tone}>
              <b>{b.title}</b>
              {b.note && <span>{b.note}</span>}
              <em>{s.here}</em>
            </a>
          ))}
        </nav>
        <nav className="sheet-pages" aria-label={s.pagesLabel} data-tone="forest">{all.map(link)}</nav>
      </dialog>

      <main>
        <section className="plane" id="top" data-tone="green" style={place(0)}>{first}</section>
        {bands.map((b, i) => (
          <Fragment key={b.id}>
            <div className={i === last ? "band last" : "band"} data-tone={b.tone} style={place(i + 1)}>
              <h2>
                <a href={`#${b.id}`}>
                  <b>{b.title}</b>
                  {b.note && <span>{b.note}</span>}
                </a>
              </h2>
              {i === last && <button type="button" className="btn copy" data-copy={release.publish.oneLine}>{s.install.copy}</button>}
            </div>
            <section className="plane" id={b.id} data-tone={b.tone} style={place(i + 1)} aria-label={b.title}>
              {b.body}
              {i === last && (
                <footer className="site-end" data-tone="forest">
                  <a className="next" href={`/${lang}/os/`}>
                    <b>Grassfield OS</b>
                    <p>{s.footer.os}</p>
                  </a>
                  <nav id="pages" aria-label={s.mapLabel}>{all.map(link)}</nav>
                  <p>{s.footer.legal}</p>
                </footer>
              )}
            </section>
          </Fragment>
        ))}
      </main>
      <svg className="defs" aria-hidden="true">
        <symbol id="mark" viewBox="1.5 5.1 21 13.7"><path d={markPath} /></symbol>
      </svg>
      <StackScene copied={s.copied} selected={s.selected} />
    </div>
  );
}
