import type { Locale } from "@/i18n";
import { $$ } from "./dom";

/** The drawn menu bars show the visitor's own time. */
export function mountClocks(lang: Locale, signal: AbortSignal) {
  const format = new Intl.DateTimeFormat(lang, { weekday: "short", hour: "2-digit", minute: "2-digit" });
  const tick = () => $$(".clock").forEach((c) => { c.textContent = format.format(new Date()); });
  tick();
  const timer = setInterval(tick, 15_000);
  signal.addEventListener("abort", () => clearInterval(timer));
}
