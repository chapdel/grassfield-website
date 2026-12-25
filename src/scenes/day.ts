import type { Dict } from "@/i18n";
import { sizes, windowHtml, type App } from "@/draw/windows";
import { $, $$, calm, el, px, say, sprout } from "./dom";
import { onWidth } from "./hero";

// Plateaus, the seven apps on one line, Calm and Glance.
export function mountDay(d: Dict["desk"], t: Dict["home"]["day"], signal: AbortSignal) {
  const tiers = $$("#tiers .tier");
  let order = tiers.map((_, i) => i);
  const stack = () => tiers.forEach((k, i) => { k.style.setProperty("--d", String(order.indexOf(i))); k.setAttribute("aria-pressed", String(order[0] === i)); });
  tiers.forEach((k, i) => k.addEventListener("click", () => {
    // the front one goes to the back, any other comes to the front
    order = order[0] === i ? [...order.slice(1), i] : [i, ...order.filter((x) => x !== i)];
    stack();
  }, { signal }));

  const [name, text, box] = [$("#app-name"), $("#app-text"), $("#show7")];
  const line = $$("#line7 .tile");
  const apps = line.map((k) => k.dataset.app as keyof typeof t.seven);
  let current = -1;
  const show = (i: number, quiet = false) => {
    if (i === current) return;
    current = i;
    const app = apps[i]!;
    say(name, d.apps[app]);
    say(text, t.seven[app]);
    line.forEach((k, j) => { k.style.setProperty("--w", j === i ? "70%" : "0%"); k.setAttribute("aria-pressed", String(j === i)); });
    const W = box.parentElement!.clientWidth;
    const win = el(windowHtml(app as App, d, `s${i}`, "on"));
    px(win, { width: Math.min(sizes[app][0], W * 0.88), height: sizes[app][1] });
    box.replaceChildren(win);
    if (quiet) return;
    win.style.transformOrigin = `${-(W - 90) * (0.5 - (i + 0.5) / apps.length) + win.offsetWidth / 2}px 110%`;
    sprout(win);
    if (!calm()) name.animate([{ transform: "translateY(.12em)", opacity: 0.2 }, { transform: "none", opacity: 1 }], { duration: 220, easing: "cubic-bezier(.32,.72,0,1)" });
  };
  line.forEach((k, i) => {
    k.addEventListener("click", () => show(i), { signal });
    k.addEventListener("focus", () => show(i), { signal });
    k.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") show(i); }, { signal });
  });
  show(0, true);
  onWidth(() => { const same = current; current = -1; show(same, true); }, signal);

  const toggle = (e: Element, state: string) => {
    const on = e.getAttribute(state) !== "true";
    e.setAttribute(state, String(on));
    return on;
  };
  $("#calm").addEventListener("click", () => { $("#calm span").textContent = toggle($("#calm"), "aria-checked") ? t.calmOn : t.calmOff; }, { signal });
  $("#space").addEventListener("click", () => toggle($("#space"), "aria-pressed"), { signal });
}
