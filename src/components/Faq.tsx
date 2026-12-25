import type { Dict, Locale } from "@/i18n";
import { Page } from "./parts";
import { Rich } from "./Rich";
import type { Tone } from "./Stack";

const tones: Tone[] = ["surface", "lichen", "lake"];
const ids = ["before", "daily", "project"];

export function Faq({ t, lang }: { t: Dict; lang: Locale }) {
  const p = t.faq;
  // Structured data for search engines, in the page itself.
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: p.groups.flatMap((g) => g.items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a!.replaceAll("`", "") } }))),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll("<", "\\u003c") }} />
      <Page
        t={t} lang={lang} path="faq" h1={p.h1} lead={p.lead} visual={<svg className="giant" aria-hidden="true"><use href="#mark" /></svg>}
        plateaus={p.groups.map((g, i) => ({
          id: ids[i]!, title: g.title, note: g.note, tone: tones[i]!,
          body: (
            <div className="qa">
              {g.items.map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p><Rich>{a!}</Rich></p>
                </details>
              ))}
            </div>
          ),
        }))}
      />
    </>
  );
}
