import type { Dict } from "@/i18n";
import { art } from "@/draw/art";
import { feedHtml, layoutHtml, menuHtml, tileHtml, windowHtml, type App } from "@/draw/windows";
import { $, $$, calm, clamp, compact, el, px } from "./dom";
import { count } from "./desk";
import { radios } from "./radios";

// One camera pulls back from the capsule to the whole desktop, driven by the scroll.
export function mountCamera(d: Dict["desk"], t: Dict["home"]["form"], signal: AbortSignal) {
  const [zoom, stage, view, cam] = [$("#zoom"), $(".stage"), $("#view"), $("#cam")];
  cam.replaceChildren(el(`<div class="wall">${art("dawn", "cw")}</div>`), el(menuHtml(d)));
  const win = el(windowHtml("files", d, "cf", "on"));
  const dock = el('<div class="dock"></div>');
  const feed = el(feedHtml(d));
  cam.append(win, dock, feed);
  ([["files", 1], ["memos", 3], ["preview", 0], ["activity", 2], ["settings", 1]] as [App, number][]).forEach(([app, start]) => {
    let n = start;
    const tile = el(tileHtml(app, d));
    count(tile, d, n);
    tile.onclick = () => { n = (n + 1) % 4; count(tile, d, n); };
    dock.append(tile);
  });
  $$<HTMLButtonElement>("button", cam).forEach((b) => { b.tabIndex = -1; }); // a picture: the words are beside it
  $$(".cap button", win).forEach((b, i) => { b.onmouseenter = b.onclick = () => { $(".cue p").textContent = t.signs[i]!; }; });
  $(".cap", win).onmouseleave = () => { $(".cue p").textContent = t.cues[0]![1]!; };
  const layouts = el(layoutHtml("left"));
  cam.append(layouts);
  const material = $("#material");
  radios(material, (b) => { cam.dataset.m = b.dataset.level; }, signal);

  // The wallpaper behind the Feed, drawn very small once and stretched: the same mist, without a live blur in a camera
  // that moves. Two sizes: Mist and Light Mist.
  let frosted = "";
  const frost = (w: number, h: number, x: number, y: number) => {
    const key = `${w}x${h}`;
    if (frosted === key) return;
    frosted = key;
    const img = new Image();
    img.onload = () => {
      const back = el('<div class="bk"></div>');
      [30, 19].forEach((k) => {
        const c = document.createElement("canvas");
        c.width = Math.round(w / k);
        c.height = Math.round(h / k);
        c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
        px(c, { left: -x, top: -y, width: w, height: h });
        back.append(c);
      });
      feed.querySelector(".bk")?.remove();
      feed.append(back);
      feed.classList.add("frost");
    };
    img.src = `data:image/svg+xml,${encodeURIComponent(art("dawn", "fr").replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `))}`;
  };

  let stops: [number, number, number][] = []; // x, y and scale of each view, in the desktop's own px
  let shown = -1;
  const build = () => {
    const [W, H, wide] = [view.clientWidth, view.clientHeight, !compact()];
    const vw = wide ? W : 620;
    const vh = (vw * H) / W;
    px(cam, { width: vw, height: vh });
    const w = { x: wide ? vw * 0.08 : 24, y: wide ? 44 : 54, w: 570, h: Math.min(330, vh - 150) };
    const line = vh - 14;
    const fh = feed.offsetHeight;
    // under the window on a phone, unless the Dock is there
    const below = w.y + w.h + 22;
    const f = { x: wide ? vw - 330 - vw * 0.07 : vw - 350, y: wide || below + fh > line - 70 ? 54 : below };
    px(win, { left: w.x, top: w.y, width: w.w, height: w.h });
    px(feed, { left: f.x, top: f.y });
    px(layouts, { left: w.x + 42, top: w.y + 42 });
    frost(vw, vh, f.x, f.y);
    const whole = W / vw;
    const capsule = Math.min(((wide ? 0.62 : 0.84) * W) / 72, (0.66 * H) / 26);
    const window = Math.min((0.9 * W) / w.w, (0.94 * H) / w.h);
    const horizon = Math.min((0.92 * W) / dock.offsetWidth, wide ? 3.4 : 9);
    const mist = Math.min(wide ? 2.9 : whole * 1.75, (H - 36) / fh);
    const views: [number, number, number][] = [
      [w.x + 49, w.y + 23, capsule],
      [w.x + w.w / 2, w.y + w.h / 2, window],
      [vw / 2, line - (H / horizon) * 0.3, horizon],
      [f.x + 330 * (wide ? 0.42 : 0.5), f.y + fh / 2, mist],
      [vw / 2, vh / 2, whole],
    ];
    // never past the wallpaper's edges
    stops = views.map(([x, y, s]) => [clamp(x, W / 2 / s, Math.max(W / 2 / s, vw - W / 2 / s)), clamp(y, H / 2 / s, Math.max(H / 2 / s, vh - H / 2 / s)), s]);
  };
  // How far the scroll has gone, from the first view to the last. In a very small window the stage stays put and shows the
  // whole desktop, with every sentence under it.
  const travel = () => zoom.offsetHeight - stage.offsetHeight;
  const film = () => {
    const z = zoom.getBoundingClientRect();
    if (z.top > innerHeight || z.bottom < 0) return;
    const way = getComputedStyle(stage);
    const at = (way.position === "sticky" ? clamp((parseFloat(way.top) - z.top) / travel(), 0, 1) : 1) * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(at));
    let u = clamp((at - i - 0.22) / 0.62, 0, 1);
    u = calm() ? Math.round(u) : u * u * (3 - 2 * u);
    const [x0, y0, s0] = stops[i]!;
    const [x1, y1, s1] = stops[i + 1]!;
    const s = s0 * (s1 / s0) ** u;
    const k = Math.abs(s0 - s1) < 0.02 ? u : (1 / s - 1 / s0) / (1 / s1 - 1 / s0); // the centre follows the scale: no drift
    cam.style.transform = `translate(${view.clientWidth / 2 - (x0 + (x1 - x0) * k) * s}px,${view.clientHeight / 2 - (y0 + (y1 - y0) * k) * s}px) scale(${s})`;
    const cue = i + (u > 0.5 ? 1 : 0);
    if (cue === shown) return;
    shown = cue;
    $$(".cue").forEach((c, j) => c.classList.toggle("on", j === cue));
    layouts.classList.toggle("on", cue === 1);
  };
  // The keyboard reaches Material before the scroll does: go to its view.
  material.addEventListener("focusin", () => {
    if (shown === 3 || getComputedStyle(stage).position !== "sticky") return;
    const top = zoom.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stage).top);
    scrollTo({ top: top + (travel() * 3) / (stops.length - 1), behavior: "instant" });
  }, { signal });

  let asked = 0;
  const again = () => { build(); film(); };
  addEventListener("scroll", () => { asked ||= requestAnimationFrame(() => { asked = 0; film(); }); }, { passive: true, signal });
  addEventListener("resize", again, { signal });
  again();
  void document.fonts?.ready.then(again);
}
