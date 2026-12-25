import type { Words } from "@/draw/windows";
import { $, $$, calm, compact, px, sprout } from "./dom";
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
  // The memo stands at the right, at the first height where it hides no word of the title. Without one, it waits in the Dock.
  const spot = (): [number, number] | undefined => {
    const box = root.getBoundingClientRect();
    const [w, h] = desk.size("memos");
    const x = root.clientWidth * 0.966 - w;
    const ink = $$(".hero h1, .hero > p").flatMap((e) => {
      const words = document.createRange();
      words.selectNodeContents(e);
      return [...words.getClientRects()].map((r) => ({ right: r.right - box.left, top: r.top - box.top + r.height * 0.13, bottom: r.bottom - box.top }));
    });
    for (let y = 14; y + h < desk.dock.offsetTop - 14; y += 6) if (!ink.some((r) => r.right > x - 14 && r.top < y + h + 10 && r.bottom > y - 10)) return [x, y];
    return undefined;
  };
  let place: [number, number] | undefined; // where the page put the memo; a visitor who moves it keeps it
  const memo = () => {
    place = spot();
    const w = desk.open("memos", place ?? [root.clientWidth * 0.5, 14], !intro);
    $(".memo", w.el).textContent = t.memoHint;
    if (!place) desk.stow(w);
  };
  const again = () => {
    const w = desk.get("memos");
    // where it is going, not where it is: it may still be moving from the last resize
    const { left, top } = w?.el.style ?? {};
    if (w && !w.min && place && Math.hypot(parseFloat(left!) - place[0], parseFloat(top!) - place[1]) < 2) {
      place = spot();
      if (place) px(w.el, { left: place[0], top: place[1] }); else desk.stow(w);
    }
    desk.keepInside();
  };
  if (wide) {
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
  addEventListener("resize", again, { signal });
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
