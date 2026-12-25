import type { ReactNode } from "react";
import type { Dict, Locale } from "@/i18n";
import { Install } from "./Install";
import { Rich } from "./Rich";
import { Stack, type PageKey, type Plateau } from "./Stack";
import "@/draw/draw.css";
import "./home.css";
import "./pages.css";

// The parts of the inner pages.

/** An inner page: a title on the first plateau, its own plateaus, then Install. */
export function Page({ t, lang, path, h1, lead, visual, plateaus, install = <Install t={t.site.install} lang={lang} /> }: { t: Dict; lang: Locale; path: PageKey; h1: string; lead: string; visual?: ReactNode; plateaus: Plateau[]; install?: ReactNode }) {
  return (
    <Stack
      t={t} lang={lang} path={`${path}/`} plateaus={plateaus} install={install}
      first={
        <div className="head">
          <h1>{h1}</h1>
          <p className="lead">{lead}</p>
          {visual}
        </div>
      }
    />
  );
}

/** Statements at the left, what they mean at the right. */
export const Says = ({ rows }: { rows: string[][] }) => (
  <div className="says">
    {rows.map(([title, text]) => (
      <div key={title}>
        <h3>{title}</h3>
        <p><Rich>{text!}</Rich></p>
      </div>
    ))}
  </div>
);

/** A name and a sentence, side by side; `tall` ones fill their plateau. The columns follow the count, so none is alone on its row. */
export const Facts = ({ rows, tall = false }: { rows: string[][]; tall?: boolean }) => (
  <dl className={tall ? "facts tall" : "facts"} data-n={rows.length}>
    {rows.map(([name, text]) => (
      <div key={name}>
        <dt>{name}</dt>
        <dd><Rich>{text!}</Rich></dd>
      </div>
    ))}
  </dl>
);

/** A drawing beside its statements. */
export const Split = ({ html, rows }: { html: string; rows: string[][] }) => (
  <div className="split">
    <Still html={html} />
    <Says rows={rows} />
  </div>
);

/** A drawing: the words beside it say the same. */
export const Still = ({ html, className = "still" }: { html: string; className?: string }) => <div className={className} aria-hidden="true" inert dangerouslySetInnerHTML={{ __html: html }} />;
