import type { Dict, Locale } from "@/i18n";
import { stills } from "@/draw/stills";
import { icon, windowHtml } from "@/draw/windows";
import { Drawn } from "./Drawn";
import { Facts, Page, Still } from "./parts";
import { Rich } from "./Rich";
import type { Plateau, Tone } from "./Stack";

type Name = keyof Dict["apps"]["list"];

// Each app is drawn doing what its sentence says. `wide` runs under the words, `flip` puts the drawing first, `edge` runs to the side of the page.
const looks: Record<Name, { tone: Tone; form?: "wide" | "flip" | "edge"; draw: (d: Dict["desk"]) => string }> = {
  files: { tone: "surface", draw: stills.glance },
  memos: { tone: "lichen", form: "wide", draw: stills.papers },
  preview: { tone: "lake", form: "flip", draw: stills.pdf },
  activity: { tone: "forest", draw: (d) => windowHtml("activity", d, "a-activity", "on") },
  screenshot: { tone: "terre", form: "edge", draw: (d) => windowHtml("screenshot", d, "a-shot", "on") },
  settings: { tone: "surface", form: "flip", draw: (d) => windowHtml("settings", d, "a-settings", "on") },
  store: { tone: "green", draw: (d) => windowHtml("store", d, "a-store", "on") },
};
const order = Object.keys(looks) as Name[];

export function Apps({ t, lang }: { t: Dict; lang: Locale }) {
  const { apps: p, desk: d } = t;
  const plateaus = order.map((app): Plateau => {
    const a = p.list[app];
    const { tone, form = "", draw } = looks[app];
    return {
      id: app, title: d.apps[app], note: a.note, tone,
      body: (
        <>
          <div className={`app ${form} app-${app}`}>
            <div className="words">
              <h3 className="big">{a.say}</h3>
              {a.not && <p className="not"><b>{p.not}</b> <Rich>{a.not}</Rich></p>}
            </div>
            <Still className="show" html={draw(d)} />
          </div>
          <Facts rows={a.facts} />
        </>
      ),
    };
  });
  // The two apps the desktop installs from their own projects. They draw their own windows, so none is drawn here.
  plateaus.push({
    id: "with", title: p.with.title, note: p.with.note, tone: "lichen",
    body: (
      <>
        <h3 className="big">{p.with.say}</h3>
        <div className="pair">
          {p.with.list.map((a) => (
            <section key={a.id}>
              <img src={`/icons/apps/${a.id}.svg`} alt="" width="96" height="96" loading="lazy" />
              <h4>{a.name}</h4>
              <p className="does">{a.does}</p>
              <ul>{a.facts.map((f) => <li key={f}>{f}</li>)}</ul>
            </section>
          ))}
        </div>
        <p className="foot">{p.with.not}</p>
      </>
    ),
  });
  return (
    <Page
      t={t} lang={lang} path="apps" h1={p.h1} lead={p.lead} plateaus={plateaus}
      visual={
        <nav className="jump" aria-label={p.jump}>
          <div className="line7">
            {order.map((app) => (
              <a key={app} className="tile" href={`#${app}`} aria-label={d.apps[app]}>
                <Drawn as="span" className="contents" html={icon(app)} />
                <i />
              </a>
            ))}
          </div>
        </nav>
      }
    />
  );
}
