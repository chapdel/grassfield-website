import type { Dict, Locale } from "@/i18n";
import { stills } from "@/draw/stills";
import { Facts, Page, Says, Split, Still } from "./parts";
import { Rich } from "./Rich";
import type { Plateau } from "./Stack";

export function Desktop({ t, lang }: { t: Dict; lang: Locale }) {
  const { desktop: p, desk: d } = t;
  const plateaus: Plateau[] = [
    { id: "windows", ...p.windows, tone: "surface", body: <><Still html={stills.windows(d)} /><Says rows={p.windows.rows} /></> },
    {
      id: "dock", ...p.dock, tone: "lichen",
      body: (
        <>
          <Still className="docks" html={stills.docks(p.dock.forms)} />
          <p className="foot">{p.dock.formsNote}</p>
          <Facts rows={p.dock.rows} />
        </>
      ),
    },
    { id: "places", ...p.places, tone: "lake", body: <Split html={stills.overview(d)} rows={p.places.rows} /> },
    { id: "search", ...p.search, tone: "forest", body: <><Still html={stills.search(d)} /><Facts rows={p.search.rows} /></> },
    { id: "calm", ...p.calm, tone: "terre", body: <><Still className="still duo" html={stills.calm(d)} /><Says rows={p.calm.rows} /></> },
    {
      id: "hands", ...p.hands, tone: "surface",
      body: (
        <>
          <h3 className="big">{p.hands.heading}</h3>
          <p><Rich>{p.hands.copy}</Rich></p>
          <div className="keys">
            {p.hands.groups.map((g) => (
              <section key={g.title}>
                <h3>{g.title}</h3>
                <dl>{g.keys.map(([key, does]) => <div key={key}><dt><kbd>{key}</kbd></dt><dd>{does}</dd></div>)}</dl>
              </section>
            ))}
          </div>
          <p className="foot">{p.hands.all}</p>
          <Says rows={p.hands.rows} />
        </>
      ),
    },
  ];
  return <Page t={t} lang={lang} path="desktop" h1={p.h1} lead={p.lead} plateaus={plateaus} visual={<Still html={stills.desktop(d)} />} />;
}
