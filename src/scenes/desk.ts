import { art } from "@/draw/art";
import { icon, layouts, sizes, tileHtml, windowHtml, type App, type Layout as Zone, type Words } from "@/draw/windows";
import type { Phase } from "@/lib/product";
import { $, $$, calm, clamp, el, px, sprout } from "./dom";

/** Where a layout puts a window: x, y, width, height as fractions of the room. */
const zones: Record<Zone, [number, number, number, number]> = { left: [0, 0, 0.5, 1], right: [0.5, 0, 0.5, 1], quarter: [0, 0, 0.5, 0.5], fill: [0, 0, 1, 1] };
const zoneNames = Object.keys(zones) as Zone[];

export type Win = { app: App; el: HTMLElement; min: boolean; before?: [number, number] };
/** What a visitor just did: "fold files", "left files", "look morning"… */
export type Did = "open" | "fold" | "move" | "pick" | "look" | Zone;

let ids = 0;
/** Sets a tile's line: its length counts the windows (25, 50, 70 % of the icon), pale when all are minimized. */
export function count(tile: HTMLElement, t: Words, windows: number, min = 0) {
  tile.style.setProperty("--w", `${[0, 25, 50, 70][Math.min(windows, 3)]}%`);
  tile.classList.toggle("min", windows > 0 && min === windows);
  const name = t.apps[tile.dataset.app as App] + (windows ? `, ${windows} ${windows > 1 ? t.windows : t.window}` : "");
  $(".tip", tile).textContent = name;
  tile.setAttribute("aria-label", name);
}

/** A small live desktop: open, fold, restore, drag, lay out, Overview and Glance, with the product's timings. */
export class Desk {
  wins: Win[] = [];
  selected?: HTMLElement;
  did: (what: Did, who: string) => void = () => {};
  readonly dock: HTMLElement;
  private z = 10;
  private ghost?: HTMLElement;
  /** Ends the open layout menu, if there is one. */
  private endMenu: () => void = () => {};
  private readonly full: boolean;

  constructor(readonly root: HTMLElement, private t: Words, apps: App[], private place: (d: Desk, w: number, h: number) => [number, number], private signal: AbortSignal) {
    this.full = root.classList.contains("full");
    root.classList.add("live");
    this.dock = el(`<div class="dock" role="group" aria-label="${t.dock}">${apps.map((a) => tileHtml(a, t)).join("")}</div>`);
    $$(".tile", this.dock).forEach((tile) => {
      count(tile, t, 0);
      tile.addEventListener("click", () => this.hit(tile.dataset.app as App), { signal });
    });
    root.append(this.dock);
    const file = (e: Event) => (e.target as Element).closest<HTMLElement>("[data-file]");
    root.addEventListener("click", (e) => { const f = file(e); if (f) this.pick(f); }, { signal });
    root.addEventListener("dblclick", (e) => { const k = file(e)?.dataset.kind; if (k && k !== "dir" && k !== "doc") this.open("preview"); }, { signal });
    root.addEventListener("keydown", (e) => {
      const f = file(e);
      if (e.key === " " && f) { e.preventDefault(); if (!e.repeat) { this.pick(f); this.look(); } }
      if (e.key === "Escape") this.escape();
    }, { signal });
    root.addEventListener("keyup", (e) => { if (e.key === " " && file(e)) e.preventDefault(); }, { signal });
  }

  tile(app: App) { return this.dock.querySelector<HTMLElement>(`[data-app="${app}"]`); }
  get(app: App) { return this.wins.find((w) => w.app === app); }
  private top() { return this.wins.filter((w) => !w.min).sort((a, b) => +b.el.style.zIndex - +a.el.style.zIndex)[0]; }

  sync() {
    $$(".tile", this.dock).forEach((tile) => {
      const mine = this.wins.filter((w) => w.app === tile.dataset.app);
      count(tile, this.t, mine.length, mine.filter((w) => w.min).length);
    });
  }

  /** A click in the Dock: open, restore, bring forward or put away. */
  private hit(app: App) {
    this.overview(false);
    const w = this.get(app);
    if (!w) this.open(app);
    else if (w.min) this.restore(w);
    else if (this.top() !== w) this.front(w);
    else this.fold(w);
  }

  front(w: Win) {
    w.el.style.zIndex = String(++this.z);
    this.wins.forEach((x) => x.el.classList.toggle("on", x === w));
  }

  size(app: App): [number, number] {
    const [w, h] = sizes[app];
    return [Math.min(w, this.root.clientWidth * 0.86), Math.min(h, this.root.clientHeight * 0.62)];
  }

  open(app: App, at?: [number, number], quiet = false): Win {
    const old = this.get(app);
    if (old) {
      if (old.min) this.restore(old); else this.front(old);
      return old;
    }
    const [width, height] = this.size(app);
    const [left, top] = at ?? this.place(this, width, height);
    const e = el(windowHtml(app, this.t, `w${ids++}`));
    px(e, { left, top, width, height });
    const w: Win = { app, el: e, min: false };
    this.wins.push(w);
    this.root.append(e);
    this.front(w);
    this.sync();
    const [close, minimize, zoom] = $$<HTMLButtonElement>(".cap button", e) as [HTMLButtonElement, HTMLButtonElement, HTMLButtonElement];
    close.onclick = () => this.close(w);
    minimize.onclick = () => this.fold(w);
    zoom.onclick = (ev) => this.layouts(w, zoom, ev.detail ? "click" : "key");
    let rest: ReturnType<typeof setTimeout>;
    zoom.onpointerenter = (ev) => { if (ev.pointerType === "mouse") rest = setTimeout(() => { if (!this.root.querySelector(".lay")) this.layouts(w, zoom, "rest"); }, 450); };
    zoom.onpointerleave = () => clearTimeout(rest);
    e.addEventListener("pointerdown", () => { this.overview(false); this.front(w); });
    e.addEventListener("focusin", () => this.front(w)); // the keyboard never works under another window
    e.addEventListener("keydown", (ev) => this.nudge(w, ev));
    this.drag(w, $(".bar", e));
    if (!quiet) { this.growFromTile(w); sprout(e); }
    this.did("open", app);
    return w;
  }

  /** From the window's centre to its tile's, and how much smaller the tile is. */
  private toTile(w: Win) {
    const a = (this.tile(w.app) ?? this.dock).getBoundingClientRect();
    const b = w.el.getBoundingClientRect();
    return { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, scale: a.width / b.width, box: b };
  }

  growFromTile(w: Win) {
    const { x, y, box } = this.toTile(w);
    w.el.style.transformOrigin = `${clamp(box.width / 2 + x, 0, box.width)}px ${clamp(box.height / 2 + y, 0, box.height)}px`;
  }

  /** Fold: 220 ms into a band around the middle, 330 ms to the icon. Restore plays it back in 450. */
  private foldFrames(w: Win): Keyframe[] {
    w.el.style.transformOrigin = "50% 50%";
    const { x, y, scale } = this.toTile(w);
    return [
      { transform: "none", opacity: 1, easing: "cubic-bezier(.4,0,1,1)" },
      { transform: "scaleY(.05)", opacity: 1, offset: 0.4, easing: "cubic-bezier(.4,0,.6,1)" },
      { transform: `translate(${x}px,${y}px) scale(${scale},.03)`, opacity: 0.2 },
    ];
  }

  /** The arrows move a window from its capsule. This page only: in the product, the keyboard places windows. */
  private nudge(w: Win, e: KeyboardEvent) {
    const [x, y] = { ArrowLeft: [-32, 0], ArrowRight: [32, 0], ArrowUp: [0, -32], ArrowDown: [0, 32] }[e.key] ?? [];
    if (x === undefined || y === undefined || !(e.target as Element).closest(".cap")) return;
    e.preventDefault();
    this.endMenu();
    px(w.el, { left: clamp(w.el.offsetLeft + x, 0, Math.max(0, this.root.clientWidth - w.el.offsetWidth)), top: clamp(w.el.offsetTop + y, 0, this.dock.offsetTop - 60) });
    this.did("move", w.app);
  }

  /** A window that goes away gives the keyboard to its icon. */
  private handOver(w: Win) {
    this.endMenu();
    if (w.el.contains(document.activeElement)) (this.tile(w.app) ?? this.dock.querySelector<HTMLElement>(".tile"))?.focus({ preventScroll: true });
  }

  fold(w: Win) {
    if (w.min) return;
    w.min = true;
    this.handOver(w);
    const a = w.el.animate(calm() ? [{ opacity: 1 }, { opacity: 0 }] : this.foldFrames(w), { duration: calm() ? 100 : 550, fill: "forwards" });
    a.onfinish = () => {
      if (!w.min) return;
      w.el.style.display = "none";
      const next = this.top();
      if (next) this.front(next);
      this.sync();
    };
    this.did("fold", w.app);
  }

  /** Already minimized, without the movement. */
  stow(w: Win) { w.min = true; w.el.style.display = "none"; this.sync(); }

  restore(w: Win) {
    w.min = false;
    w.el.style.display = "";
    w.el.getAnimations().forEach((a) => a.cancel());
    this.front(w);
    this.sync();
    w.el.animate(calm() ? [{ opacity: 1 }, { opacity: 0 }] : this.foldFrames(w), { duration: calm() ? 100 : 450, direction: "reverse" });
    this.did("open", w.app);
  }

  close(w: Win) {
    this.handOver(w);
    this.wins = this.wins.filter((x) => x !== w);
    this.sync();
    const next = this.top();
    if (next) this.front(next);
    w.el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: calm() ? "none" : "scale(.96)" }], { duration: calm() ? 100 : 120, fill: "forwards" }).onfinish = () => w.el.remove();
  }

  private drag(w: Win, bar: HTMLElement) {
    bar.onpointerdown = (down) => {
      if (down.button || (down.target as Element).closest("button") || this.root.classList.contains("ov")) return;
      const box = this.root.getBoundingClientRect();
      let dx = down.clientX - w.el.offsetLeft;
      const dy = down.clientY - w.el.offsetTop;
      let far = 0;
      let zone: Zone | undefined;
      bar.setPointerCapture(down.pointerId);
      w.el.classList.add("drag");
      bar.onpointermove = (m) => {
        far = Math.max(far, Math.hypot(m.clientX - down.clientX, m.clientY - down.clientY));
        if (far < 4) return;
        if (w.before) { // a window taken out of its layout gets its size back
          px(w.el, { width: w.before[0], height: w.before[1] });
          dx = Math.min(dx, w.before[0] - 40);
          w.before = undefined;
        }
        px(w.el, { left: m.clientX - dx, top: clamp(m.clientY - dy, 0, this.root.clientHeight - 60) });
        if (!this.full) return;
        const x = m.clientX - box.left;
        zone = x < 14 ? "left" : x > box.width - 14 ? "right" : m.clientY - box.top < 26 ? "fill" : undefined;
        this.hint(zone);
      };
      bar.onpointerup = bar.onpointercancel = () => {
        bar.onpointermove = bar.onpointerup = bar.onpointercancel = null;
        w.el.classList.remove("drag");
        this.hint();
        if (zone) this.put(w, zone);
        else if (far > 24) this.did("move", w.app);
      };
    };
  }

  private room(zone: Zone) {
    const [x, y, w, h] = zones[zone];
    const gap = 8;
    const top = this.full ? 32 : 8;
    const width = this.root.clientWidth;
    const height = this.dock.offsetTop - top - 14;
    return { left: gap + x * (width - gap), top: top + y * (height + gap), width: w * (width - gap) - gap, height: h * (height + gap) - gap };
  }

  /** Shows where the window would go. */
  private hint(zone?: Zone) {
    if (!this.ghost) {
      if (!zone) return;
      this.ghost = el('<div class="ghost"></div>');
      this.root.append(this.ghost);
    }
    if (zone) px(this.ghost, this.room(zone));
    this.ghost.style.opacity = zone ? "1" : "0";
  }

  put(w: Win, zone: Zone) {
    w.before ??= [w.el.offsetWidth, w.el.offsetHeight];
    px(w.el, this.room(zone));
    this.did(zone, w.app);
  }

  /** The menu of layouts under the Zoom sign, opened by a click, the keyboard, or by resting on the sign. */
  private layouts(w: Win, button: HTMLElement, by: "click" | "key" | "rest") {
    const old = this.root.querySelector<HTMLElement>(".lay");
    if (old) {
      if (old.dataset.by === "rest") old.dataset.by = "click"; // it opened under the pointer: this click keeps it
      else this.endMenu();
      return;
    }
    const menu = el(`<div class="lay mist" data-by="${by}" role="group" aria-label="${this.t.layout}">${zoneNames.map((z) => `<button type="button" data-zone="${z}" aria-label="${this.t.layouts[z]}" title="${this.t.layouts[z]}" style="--in:${layouts[z]}"></button>`).join("")}</div>`);
    const a = button.getBoundingClientRect();
    const b = this.root.getBoundingClientRect();
    this.root.append(menu);
    px(menu, { left: clamp(a.left - b.left - 20, 8, b.width - menu.offsetWidth - 8), top: a.bottom - b.top + 8 });
    menu.style.transformOrigin = "30px 0";
    sprout(menu);
    const outside = new AbortController();
    this.endMenu = () => {
      if (menu.contains(document.activeElement)) button.focus({ preventScroll: true });
      menu.remove();
      outside.abort();
      this.endMenu = () => {};
    };
    addEventListener("pointerdown", (e) => {
      if (!menu.contains(e.target as Node) && !button.contains(e.target as Node)) this.endMenu();
    }, { capture: true, signal: AbortSignal.any([outside.signal, this.signal]) });
    menu.onclick = (e) => {
      const zone = (e.target as HTMLElement).dataset.zone as Zone | undefined;
      if (!zone) return;
      this.put(w, zone);
      this.endMenu();
    };
    if (by === "key") $("button", menu).focus({ preventScroll: true });
  }

  pick(file: HTMLElement) {
    $$("[data-file]", this.root).forEach((f) => f.classList.toggle("sel", f === file));
    this.selected = file;
    file.focus({ preventScroll: true });
    this.did("pick", file.dataset.file!);
  }

  clear() {
    this.endMenu();
    $$(".panel, .look", this.root).forEach((e) => e.remove());
  }

  /** Esc closes what is on top first, then Overview. */
  escape() {
    if (this.root.querySelector(".panel, .look, .lay")) this.clear();
    else this.overview(false);
  }

  /** Glance: the file shows itself, without opening. */
  look() {
    const open = this.root.querySelector(".look");
    if (open) { open.remove(); return; }
    const file = this.selected;
    if (!file?.isConnected) return;
    const name = file.dataset.file as keyof Words["files"];
    const kind = file.dataset.kind!;
    const inside = kind === "dir" ? icon("files") : kind === "doc" ? this.t.files[name] : art(kind as Phase, `l${ids++}`);
    const p = el(`<div class="look" role="img" aria-label="${this.t.files[name]}">${inside}</div>`);
    this.root.append(p);
    const a = file.getBoundingClientRect();
    const b = p.getBoundingClientRect();
    p.style.transformOrigin = `${a.left + a.width / 2 - b.left}px ${a.top + 30 - b.top}px`;
    sprout(p);
    p.onclick = () => p.remove();
    this.did("look", name);
  }

  /** Overview: every window at once, under the named desktops. */
  overview(on: boolean) {
    if (!this.full || on === this.root.classList.contains("ov")) return;
    this.root.classList.toggle("ov", on);
    this.wins.forEach(({ el: e }) => { e.style.transform = ""; e.style.transition = ""; }); // also those put away since
    if (!on) return;
    const shown = this.wins.filter((w) => !w.min);
    const top = 140;
    const room = this.root.clientHeight - top - 96;
    const each = (this.root.clientWidth - 80) / shown.length;
    shown.forEach(({ el: e }, i) => {
      const [w, h] = [e.offsetWidth, e.offsetHeight];
      const s = Math.min((each - 28) / w, room / h, 1);
      e.style.transformOrigin = "0 0";
      e.style.transition = `transform .35s var(--enter) ${i * 0.07}s`;
      e.style.transform = `translate(${40 + each * i + (each - w * s) / 2 - e.offsetLeft}px,${top + (room - h * s) / 2 - e.offsetTop}px) scale(${s})`;
    });
  }

  /** After a resize every window is still reachable. */
  keepInside() {
    const [W, bottom] = [this.root.clientWidth, this.dock.offsetTop - 60];
    this.wins.forEach(({ app, el: e }) => {
      const at = (side: "left" | "top" | "width") => parseFloat(e.style[side]); // a window put away has no box to read
      const width = Math.min(at("width"), Math.max(this.size(app)[0], W * 0.5));
      px(e, { width, left: clamp(at("left"), 0, Math.max(0, W - width)), top: clamp(at("top"), 0, Math.max(0, bottom)) });
    });
  }
}
