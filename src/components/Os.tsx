import type { CSSProperties } from "react";
import type { Dict, Locale } from "@/i18n";
import { Facts, Page, Says } from "./parts";
import type { Plateau } from "./Stack";

export function Os({ t, lang }: { t: Dict; lang: Locale }) {
  const p = t.os;
  const plateaus: Plateau[] = [
    { id: "now", ...p.now, tone: "surface", body: <Says rows={p.now.rows} /> },
    { id: "decided", ...p.decided, tone: "lichen", body: <Says rows={p.decided.rows} /> },
    { id: "open", ...p.open, tone: "lake", body: <Facts rows={p.open.rows} tall /> },
  ];
  const floors = [["Grassfield OS", p.open.title], ["Grassfield", p.now.title], ["Omarchy", ""], ["Arch Linux", ""]];
  return (
    <Page
      t={t} lang={lang} path="os" h1={p.h1} lead={p.lead} plateaus={plateaus}
      visual={
        <ul className="floors">
          {floors.map(([name, when], i) => (
            <li key={name} className={i ? undefined : "soon"} data-tone={[undefined, "gold", "lichen", "forest"][i]} style={{ "--in": (3 - i) * 5 } as CSSProperties}>
              <b>{name}</b>
              <span>{when}</span>
            </li>
          ))}
        </ul>
      }
    />
  );
}
