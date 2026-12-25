import type { Dict } from "@/i18n";
import type { Phase } from "@/lib/product";
import { appIcon } from "@/lib/site";
import { art } from "./art";

// The drawn desktop: windows, tiles, menu bar and files as HTML strings, so the server and the scenes share one drawing.
// The words come from the dictionaries (`desk`), never from a visitor.
export type Words = Dict["desk"];
export type App = keyof Words["apps"];
type Kind = "dir" | "doc" | Phase;

export const files: [keyof Words["files"], Kind][] = [
  ["projects", "dir"], ["travel", "dir"], ["invoices", "dir"], ["morning", "dawn"],
  ["report", "doc"], ["budget", "doc"], ["evening", "evening"], ["notes", "doc"],
];

/** Each app's window at its natural size, in px. */
export const sizes: Record<App, [number, number]> = {
  files: [570, 318], memos: [290, 178], preview: [480, 330], activity: [520, 330],
  settings: [570, 372], screenshot: [520, 350], store: [560, 340], apps: [430, 270],
};

export const icon = (app: App) => `<img src="${appIcon(app)}" alt="">`;

const side = (places: readonly string[], here: number) => `<div class="side">${places.map((p, i) => `<span${i === here ? ' class="sel"' : ""}>${p}</span>`).join("")}</div>`;

const file = (t: Words, name: keyof Words["files"], kind: Kind, id: string) => {
  const look = kind === "dir" ? icon("files") : kind === "doc" ? '<span class="doc"></span>' : `<span class="doc pic">${art(kind, `${id}${name}`, 290, 240)}</span>`;
  return `<button type="button" data-file="${name}" data-kind="${kind}">${look}${t.files[name]}</button>`;
};

// The Capture editor's tools, in its order: arrow, line, rectangle, ellipse, pen, number, redact, crop.
const tools = ["M4 16 16 4M9 4h7v7", "M4 16 16 4", "M3.5 5h13v10h-13z", "M3 10a7 5.4 0 1 0 14 0 7 5.4 0 1 0-14 0", "M4 16l1.6-4.6L13.4 3.600l3 3-7.8 7.800z", "M10 3a7 7 0 1 0 .01 0M8.6 7.8 10.4 6.600V13.4", "M3 7h14v6H3zM3 10h14", "M6 2.500V14h11.500M2.5 6H14v11.5"];
const picture = '<svg class="notes" viewBox="0 0 480 274" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="#F4F7F2" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M150 70C200 62 262 78 306 118M306 118l-8-26M306 118l-27-5"/><circle cx="124" cy="74" r="19" fill="#27723F" stroke="none"/><path stroke-width="3.4" d="M119 69l6-5v20"/></svg>';
/** The Capture editor: its tools, a picture with an arrow, a number and a caption whose second line is redacted. */
const editor = (t: Words, id: string) =>
  `<div class="edit"><div class="tools">${tools.map((d, i) => `<span${i === 6 ? ' class="sel"' : ""}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg></span>`).join("")}<b>${t.screenshot.done}</b></div><div class="shot">${art("evening", id)}${picture}<p>${t.screenshot.note}<i></i></p></div></div>`;

const list: [App, number, number][] = [["preview", 31, 412], ["files", 18, 188], ["store", 14, 264], ["settings", 9, 141], ["memos", 6, 62], ["screenshot", 2, 97]];
const activity = (t: Words) => {
  const [name, cpu, memory] = t.activity.columns;
  return (
    `<div class="table"><div class="views">${t.activity.views.map((v, i) => `<span${i ? "" : ' class="sel"'}>${v}</span>`).join("")}</div>` +
    `<div class="row th"><span>${name}</span><span>${cpu}</span><span>${memory}</span></div>` +
    `${list.map(([a, c, m]) => `<div class="row"><span>${icon(a)}${t.apps[a]}</span><span><u style="--v:${c * 2.6}%"></u>${c}</span><span>${m} ${t.activity.unit}</span></div>`).join("")}</div>`
  );
};

// The product's accents, light set (tokens color.brand.green and color.accentLight.*).
const accents = ["#27723F", "#1F5FCC", "#7A3FC4", "#C2306F", "#C0302A", "#964D08", "#DCAE16", "#77B335", "#5C616B"];
const settings = (t: Words, id: string) => {
  const s = t.settings;
  const look = (i: number) => (i === 2 ? `${art("day", `${id}l2`, 160, 100)}<span class="night">${art("night", `${id}l3`, 160, 100)}</span>` : art(i ? "night" : "day", `${id}l${i}`, 160, 100));
  return (
    `${side(s.places, 3)}<div class="set"><b>${s.title}</b>` +
    `<div class="looks">${s.looks.map((name, i) => `<span${i === 2 ? ' class="sel"' : ""}><span class="look3">${look(i)}</span>${name}</span>`).join("")}</div>` +
    `<div class="group"><p>${s.material}<span class="pick">${s.materials.map((m, i) => `<span${i === 1 ? ' class="sel"' : ""}>${m}</span>`).join("")}</span></p>` +
    `<p>${s.density[0]}<span>${s.density[1]}</span></p>` +
    `<p>${s.accent}<span class="dots">${accents.map((c, i) => `<i${i ? "" : ' class="sel"'} style="background:${c}"></i>`).join("")}</span></p></div></div>`
  );
};

// Each app says where it comes from. The four drawings: a curve, a note, an envelope, a pan.
const marks = ["M7 25C11 9 21 9 25 25M7 25h4M21 25h4M14 11.500h4", "M12 23V9l12-2.500V20.500M12 23a3 2.4 0 1 1-6 0 3 2.4 0 1 1 6 0M24 20.500a3 2.4 0 1 1-6 0 3 2.4 0 1 1 6 0", "M6 9h20v14H6zM6 10l10 8 10-8", "M6 14h15v3a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6zM21 16h6"];
const store = (t: Words) =>
  `${side(t.store.places, 0)}<div class="set"><b>${t.store.places[0]}</b><div class="shelf4">${t.store.apps
    .map(([name, from], i) => `<div><span class="badge b${i}"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="${marks[i]}"/></svg></span><p>${name}<span>${from}</span></p><em>${t.store.get}</em></div>`)
    .join("")}</div></div>`;

const body: Record<App, (t: Words, id: string) => string> = {
  files: (t, id) => `${side(t.places, 1)}<div class="grid">${files.map(([n, k]) => file(t, n, k, id)).join("")}</div>`,
  memos: (t) => `<div class="memo">${t.memoList}</div>`,
  preview: (_, id) => art("dawn", id),
  activity,
  settings,
  screenshot: editor,
  store,
  apps: (t) => `<div class="icons">${(Object.keys(sizes) as App[]).filter((a) => a !== "apps").map((a) => `<div>${icon(a)}${t.apps[a]}</div>`).join("")}</div>`,
};
const sided: App[] = ["files", "settings", "store"];

/** The four layouts, as the menu of the Zoom sign draws them: what each fills of its 44 × 32 px choice. */
export const layouts = { left: "3px 22px 3px 3px", right: "3px 3px 3px 22px", quarter: "3px 22px 16px 3px", fill: "3px" };
export type Layout = keyof typeof layouts;
/** The same menu in a still picture, with one choice under the pointer. */
export const layoutHtml = (chosen: Layout) =>
  `<div class="lay mist">${Object.entries(layouts).map(([name, inset]) => `<span${name === chosen ? ' class="sel"' : ""} style="--in:${inset}"></span>`).join("")}</div>`;

/** The three signs, in the order of the capsule: close, minimize, zoom. */
export const signs = ['<path d="M1.5 1.5 8.5 8.5M8.5 1.5 1.5 8.5"/>', '<path d="M1 5H9"/>', '<rect x="1.5" y="1.5" width="7" height="7" rx="1.25"/>'];

export const capsuleHtml = (t: Words) =>
  `<div class="cap">${signs.map((s, i) => `<button type="button" aria-label="${t.signs[i]}"><svg viewBox="0 0 10 10">${s}</svg></button>`).join("")}</div>`;

export function windowHtml(app: App, t: Words, id: string, className = "", style = ""): string {
  const title = app === "files" ? t.places[1] : app === "preview" ? t.files.morning : app === "memos" ? t.memo : t.apps[app];
  return `<div class="win ${app} ${sided.includes(app) ? "sided " : ""}${className}"${style && ` style="${style}"`} role="group" aria-label="${t.apps[app]}"><div class="bar">${capsuleHtml(t)}<span class="ti">${title}</span></div><div class="bd">${body[app](t, id)}</div></div>`;
}

export const tileHtml = (app: App, t: Words) =>
  `<button type="button" class="tile" data-app="${app}" aria-label="${t.apps[app]}">${icon(app)}<i></i><span class="tip"></span></button>`;

export const menuHtml = (t: Words) =>
  `<div class="menu"><svg class="mark" aria-hidden="true"><use href="#mark"/></svg><b>${t.apps.files}</b>${t.menus.map((m) => `<span class="m">${m}</span>`).join("")}<div class="r"><span>${t.desktops[0]}</span><span class="clock"></span></div></div>`;

export const feedHtml = (t: Words) =>
  `<div class="feed mist"><b>${t.feed}</b>${t.news.map(([at, what]) => `<p>${what}<span>${at}</span></p>`).join("")}</div>`;
