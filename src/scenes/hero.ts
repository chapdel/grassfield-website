import type { Words } from "@/draw/windows";
import { $, $$, calm, compact, sprout } from "./dom";
import { Desk } from "./desk";

// The page opens with a window in front of the title: it folds onto the horizon, and the title is there.
export function mountHero(t: Words, signal: AbortSignal) {
  const root = $("#desk-hero");
  root.replaceChildren();
  const wide = !compact();
  const desk = new Desk(root, t, ["files", "apps", "memos", "preview", "activity", "screenshot", "settings", "store"], (d, w, h) => {
    const [W, H, k] = [root.clientWidth, d.dock.offsetTop, d.wins.length];
    return wide
      ? [Math.min(W - w - 20, W * 0.5 + ((k * 47) % 170)), Math.max(12, (H - h) * 0.45 + ((k * 39) % 90))]
      : [(W - w) / 2 + ((k % 3) - 1) * 10, Math.max(8, H - h - 24)];
  }, signal);

  const intro = !calm() && scrollY < 40;
  const [W, H] = [root.clientWidth, desk.dock.offsetTop];
  const [fw, fh] = desk.size("files");
  if (wide) {
    const [mw] = desk.size("memos");
    const memo = () => { $(".memo", desk.open("memos", [W - mw - W * 0.034, 24], !intro).el).textContent = t.memoHint; };
    const files = desk.open("files", [Math.min(W * 0.46, W - fw - 40), Math.min(H * 0.2, H - fh - 30)], true);
    if (intro) {
      const later = [setTimeout(() => { if (!files.min && desk.wins.includes(files)) desk.fold(files); }, 1050), setTimeout(memo, 1650)];
      signal.addEventListener("abort", () => later.forEach(clearTimeout));
    } else {
      desk.stow(files);
      memo();
    }
  } else {
    const lead = $(".hero > p");
    const y = lead.offsetTop + lead.offsetHeight + 22;
    if (H - y > 170) desk.open("files", [(W - fw) / 2, y], true).el.style.height = `${Math.min(fh, H - y - 28)}px`;
  }
  if (intro) {
    $$("main > .band").forEach((b, i) => b.animate([{ transform: "translateY(280px)" }, { transform: "none" }], { duration: 650, delay: i * 45, easing: "cubic-bezier(.24,.24,.15,1.04)", fill: "backwards" }));
    $$(".tile", desk.dock).forEach((k, i) => k.animate([{ transform: "translateY(70px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 350, delay: 240 + i * 45, easing: "cubic-bezier(.32,.72,0,1)", fill: "backwards" }));
    desk.wins.forEach((w) => { desk.growFromTile(w); sprout(w.el, 300); });
  }
  onWidth(() => desk.keepInside(), signal);
}

/** Runs when the window's width changes (a phone's address bar only changes its height). */
export function onWidth(run: () => void, signal: AbortSignal) {
  let width = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === width) return;
    width = innerWidth;
    run();
  }, { signal });
}
