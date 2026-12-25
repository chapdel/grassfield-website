import type { Dict } from "@/i18n";
import { $, $$, calm, say, whenSeen } from "./dom";
import { radios } from "./radios";

// What the script lays down, then lifts away; and Super + T on one window at a time.
export function mountTrust(t: Dict["home"]["trust"], signal: AbortSignal) {
  const safe = $(".safe");
  const layers = $$("#layers li");
  const go = (enter: boolean) => {
    layers.forEach((l, i) => l.style.setProperty("--w", `${(enter ? layers.length - 1 - i : i) * 0.11}s`));
    safe.classList.toggle("out", !enter);
    say($("#way-command"), `bash grassfield-install.sh${enter ? "" : " --uninstall"}`);
    say($("#way-say"), enter ? t.enterSay : t.leaveSay);
  };
  radios($("#way"), (_, i) => go(i === 0), signal);
  if (!calm()) {
    go(true);
    safe.classList.add("out");
    whenSeen($("#layers"), 0.3, () => { if ($('#way [role="radio"]').getAttribute("aria-checked") === "true") safe.classList.remove("out"); }, signal);
  }
  const tl = $("#tl");
  tl.addEventListener("click", () => { tl.dataset.n = String((Number(tl.dataset.n) + 1) % 4); }, { signal });
}
