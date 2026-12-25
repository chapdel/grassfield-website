import type { Dict, Locale } from "@/i18n";
import { release } from "@/lib/release";

/** A command on its horizon line, with its Copy button. */
export function Command({ command, copy }: { command: string; copy: string }) {
  return (
    <div className="cmd">
      <code>{command}</code>
      <button type="button" className="btn" data-copy={command}>{copy}</button>
    </div>
  );
}

/** The Install plateau, the last one of every page. */
export function Install({ t, lang }: { t: Dict["site"]["install"]; lang: Locale }) {
  return (
    <div className="inst">
      <h3>{t.heading}</h3>
      <Command command={release.publish.oneLine} copy={t.copyShort} />
      <div className="need">
        <p><b>{t.needTitle}</b> {t.need}</p>
        <p><b>{t.betaTitle}</b> {t.beta}</p>
        <p><b>{t.moreTitle}</b> <a href={`/${lang}/download/`}>{t.more}</a></p>
      </div>
    </div>
  );
}
