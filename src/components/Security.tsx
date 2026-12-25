import type { Dict, Locale } from "@/i18n";
import { stills } from "@/draw/stills";
import { groupedFingerprint, release } from "@/lib/release";
import { Facts, Page, Says, Split, Still } from "./parts";
import type { Plateau } from "./Stack";

export function Security({ t, lang }: { t: Dict; lang: Locale }) {
  const { security: p, desk: d } = t;
  const plateaus: Plateau[] = [
    { id: "lock", ...p.lock, tone: "surface", body: <Says rows={p.lock.rows} /> },
    { id: "ask", ...p.ask, tone: "lichen", body: <Split html={stills.ask(d)} rows={p.ask.rows} /> },
    {
      id: "signed", ...p.signed, tone: "lake",
      body: (
        <>
          <div className="list print">
            <h3>{t.download.check.keyTitle}</h3>
            <p className="hash">{groupedFingerprint(release.key.fingerprint)}</p>
          </div>
          <Facts rows={p.signed.rows} />
        </>
      ),
    },
    {
      id: "network", ...p.network, tone: "forest",
      body: (
        <>
          <h3 className="big">{p.network.heading}</h3>
          <p>{p.network.body}</p>
          <div className="list">
            <dl>{p.network.hosts.map(([host, why]) => <div key={host}><dt>{host}</dt><dd>{why}</dd></div>)}</dl>
          </div>
        </>
      ),
    },
    { id: "limits", ...p.limits, tone: "terre", body: <Says rows={p.limits.rows} /> },
  ];
  return <Page t={t} lang={lang} path="security" h1={p.h1} lead={p.lead} plateaus={plateaus} visual={<Still html={stills.lock(d)} />} />;
}
