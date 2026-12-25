import type { Dict, Locale } from "@/i18n";
import { groupedFingerprint, groupedHash, release } from "@/lib/release";
import { Command } from "./Install";
import { Facts, Page } from "./parts";
import { Rich } from "./Rich";
import type { Plateau } from "./Stack";

export function Download({ t, lang }: { t: Dict; lang: Locale }) {
  const p = t.download;
  const { publish, key, packages, channel, version, uninstall } = release;
  // an ISO date is midnight UTC: written in UTC, whatever the build machine's zone
  const date = new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(publish.date));

  const plateaus: Plateau[] = [
    { id: "before", ...p.before, tone: "surface", body: <Facts rows={p.before.rows} tall /> },
    {
      id: "during", ...p.during, tone: "lichen",
      body: (
        <>
          <ol className="steps">
            {p.during.steps.map(([what, more]) => <li key={what}><b>{what}</b><p><Rich>{more!}</Rich></p></li>)}
          </ol>
          <div className="list">
            <h3>{p.during.optionsTitle}</h3>
            <dl>{publish.options.map((o) => <div key={o}><dt><code>{o}</code></dt><dd>{p.during.options[o]}</dd></div>)}</dl>
            <p>{p.during.log} <code>{publish.log}</code></p>
          </div>
        </>
      ),
    },
    {
      id: "check", ...p.check, tone: "lake",
      body: (
        <>
          <h3 className="big">{p.check.heading}</h3>
          <p>{p.check.body}</p>
          <div className="lines">
            <div className="cmd">
              <code>{publish.checked.join("\n")}</code>
              <button type="button" className="btn" data-copy={publish.checked.join("\n")}>{p.copy}</button>
            </div>
          </div>
          <div className="says">
            <div>
              <h3>{p.check.shaTitle}</h3>
              <div>
                <p className="hash" id="sha256">{groupedHash(publish.sha256)}</p>
                <p><Rich>{p.check.sha}</Rich></p>
              </div>
            </div>
            <div>
              <h3>{p.check.keyTitle}</h3>
              <div>
                <p className="hash" id="fingerprint">{groupedFingerprint(key.fingerprint)}</p>
                <p>{p.check.key} <a href={key.file}>{p.check.keyFile}</a></p>
              </div>
            </div>
          </div>
        </>
      ),
    },
    {
      id: "packages", ...p.packages, tone: "forest",
      body: (
        <>
          <h3 className="big">{p.packages.lead}</h3>
          <div className="list">
            <dl>{packages.map(({ name, role }) => <div key={name}><dt><code>{name}</code></dt><dd>{p.packages.list[name]}</dd><dd>{p.packages.roles[role]}</dd></div>)}</dl>
          </div>
        </>
      ),
    },
    {
      id: "after", ...p.after, tone: "terre",
      body: (
        <>
          <Facts rows={p.after.rows} />
          <div id="uninstall">
            <h3 className="big">{p.after.leaveTitle}</h3>
            <p>{p.after.leave}</p>
            <Command command={uninstall} copy={p.copy} />
            <div className="says">
              <div>
                <p>{p.after.keep}</p>
                <p>{p.after.fetch} <code>{publish.checked[0]}</code></p>
              </div>
            </div>
          </div>
        </>
      ),
    },
  ];
  return (
    <Page
      t={t} lang={lang} path="download" h1={p.h1} lead={p.lead} plateaus={plateaus}
      install={<div className="inst"><h3>{t.site.install.ready}</h3><Command command={publish.oneLine} copy={p.copy} /></div>}
      visual={
        <>
          <Command command={publish.oneLine} copy={p.copy} />
          <dl className="release">
            <div><dt>{p.version}</dt><dd>{version}</dd></div>
            <div><dt>{p.channel}</dt><dd>{p[channel]}</dd></div>
            <div><dt>{p.published}</dt><dd>{date}</dd></div>
          </dl>
        </>
      }
    />
  );
}
