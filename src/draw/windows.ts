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
  files: [570, 318], memos: [290, 178], preview: [480, 330], activity: [400, 270],
  settings: [430, 320], screenshot: [480, 320], store: [430, 290], apps: [430, 270],
};

export const icon = (app: App) => `<img src="${appIcon(app)}" alt="">`;

const rows = (title: string, list: readonly (readonly string[])[]) =>
  `<div class="set"><b>${title}</b>${list.map(([k, v]) => `<p>${k}${v ? `<span>${v}</span>` : ""}</p>`).join("")}</div>`;

const file = (t: Words, name: keyof Words["files"], kind: Kind, id: string) => {
  const look = kind === "dir" ? icon("files") : kind === "doc" ? '<span class="doc"></span>' : `<span class="doc pic">${art(kind, `${id}${name}`, 290, 240)}</span>`;
  return `<button type="button" data-file="${name}" data-kind="${kind}">${look}${t.files[name]}</button>`;
};

// An arrow, a step number and a redacted line over a picture: what the Screenshot editor draws.
const notes =
  '<svg viewBox="0 0 480 274" fill="none" stroke="#F4F7F2" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M150 70C200 62 262 78 306 118M306 118l-8-26M306 118l-27-5"/><circle cx="124" cy="74" r="19" fill="#27723F" stroke="none"/><path stroke-width="3.4" d="M119 69l6-5v20"/><rect x="40" y="222" width="170" height="24" rx="4" fill="#0C1A15" stroke="none"/></svg>';

const body: Record<App, (t: Words, id: string) => string> = {
  files: (t, id) => `<div class="side">${t.places.map((p, i) => `<span${i === 1 ? ' class="sel"' : ""}>${p}</span>`).join("")}</div><div class="grid">${files.map(([n, k]) => file(t, n, k, id)).join("")}</div>`,
  memos: (t) => `<div class="memo">${t.memoList}</div>`,
  preview: (_, id) => art("dawn", id),
  activity: (t) => `<div class="rows">${([["files", 18], ["memos", 6], ["preview", 31], ["settings", 9], ["store", 14]] as [App, number][]).map(([a, v]) => `<div>${t.apps[a]}<u style="--v:${v}%"></u><em>${v} %</em></div>`).join("")}</div>`,
  settings: (t) => rows(t.settings.title, t.settings.rows),
  screenshot: (_, id) => `<div class="shot">${art("evening", id)}${notes}</div>`,
  store: (t) => rows(t.store.title, t.store.rows),
  apps: (t) => `<div class="icons">${(Object.keys(sizes) as App[]).filter((a) => a !== "apps").map((a) => `<div>${icon(a)}${t.apps[a]}</div>`).join("")}</div>`,
};

/** The three signs, in the order of the capsule: close, minimize, zoom. */
export const signs = ['<path d="M1.5 1.5 8.5 8.5M8.5 1.5 1.5 8.5"/>', '<path d="M1 5H9"/>', '<rect x="1.5" y="1.5" width="7" height="7" rx="1.25"/>'];

export function windowHtml(app: App, t: Words, id: string, className = "", style = ""): string {
  const title = app === "files" ? t.places[1] : app === "preview" ? t.files.morning : app === "memos" ? t.memo : t.apps[app];
  const capsule = signs.map((s, i) => `<button type="button" aria-label="${t.signs[i]}"><svg viewBox="0 0 10 10">${s}</svg></button>`).join("");
  return `<div class="win ${app} ${app === "files" ? "sided " : ""}${className}"${style && ` style="${style}"`} role="group" aria-label="${t.apps[app]}"><div class="bar"><div class="cap">${capsule}</div><span class="ti">${title}</span></div><div class="bd">${body[app](t, id)}</div></div>`;
}

export const tileHtml = (app: App, t: Words) =>
  `<button type="button" class="tile" data-app="${app}" aria-label="${t.apps[app]}">${icon(app)}<i></i><span class="tip"></span></button>`;

export const menuHtml = (t: Words) =>
  `<div class="menu"><svg class="mark" aria-hidden="true"><use href="#mark"/></svg><b>${t.apps.files}</b>${t.menus.map((m) => `<span class="m">${m}</span>`).join("")}<div class="r"><span>${t.desktops[0]}</span><span class="clock"></span></div></div>`;

export const feedHtml = (t: Words) =>
  `<div class="feed mist"><b>${t.feed}</b>${t.news.map(([at, what]) => `<p>${what}<span>${at}</span></p>`).join("")}</div>`;
