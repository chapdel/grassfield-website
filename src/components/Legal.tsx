import type { Dict, Locale } from "@/i18n";
import { publisher } from "@/lib/site";
import { Page, Says } from "./parts";

// The publisher and the host come from `publisher` in src/lib/site.ts; until the owner fills it, the page says they will be
// published before the launch.
export function Legal({ t, lang }: { t: Dict; lang: Locale }) {
  const p = t.legal;
  const who = p.publisher;
  const rows = publisher
    ? [[who.name, `${publisher.name}, ${publisher.status}, ${publisher.address}`], [who.host, publisher.host], [who.contact, publisher.email]]
    : [[who.name, who.pendingName], [who.host, who.pendingHost]];
  return (
    <Page
      t={t} lang={lang} path="legal" h1={p.h1} lead={p.lead} visual={<svg className="giant" aria-hidden="true"><use href="#mark" /></svg>}
      plateaus={[
        { id: "publisher", title: who.title, note: who.note, tone: "surface", body: <Says rows={rows} /> },
        { id: "privacy", ...p.privacy, tone: "lichen", body: <Says rows={p.privacy.rows} /> },
        { id: "licences", ...p.licences, tone: "lake", body: <Says rows={p.licences.rows} /> },
      ]}
    />
  );
}
