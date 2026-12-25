import type { Dict, Locale } from "@/i18n";
import { icon, windowHtml } from "@/draw/windows";
import { Drawn } from "./Drawn";
import { Facts, Page, Still } from "./parts";
import { Rich } from "./Rich";
import type { Plateau, Tone } from "./Stack";

const tones = { files: "surface", memos: "lichen", preview: "lake", activity: "forest", screenshot: "terre", settings: "surface", store: "green" } satisfies Record<string, Tone>;
const order = Object.keys(tones) as (keyof typeof tones)[];

export function Apps({ t, lang }: { t: Dict; lang: Locale }) {
  const { apps: p, desk: d } = t;
  const plateaus = order.map((app): Plateau => {
    const a = p.list[app];
    return {
      id: app, title: d.apps[app], note: a.note, tone: tones[app],
      body: (
        <>
          <div className="app">
            <div>
              <h3 className="big">{a.say}</h3>
              {a.not && <p className="not"><b>{p.not}</b> <Rich>{a.not}</Rich></p>}
            </div>
            <Still className="show" html={windowHtml(app, d, `a-${app}`, "on")} />
          </div>
          <Facts rows={a.facts} />
        </>
      ),
    };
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
